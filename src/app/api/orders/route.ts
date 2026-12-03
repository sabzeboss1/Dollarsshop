import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createOrderSchema } from "@/lib/validators";
import { generateReference } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getStoreConfig } from "@/lib/settings";
import { computeFullCustomizationExtraFee } from "@/lib/pricing";
import { notifyNewOrder } from "@/lib/mail";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`order:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Trop de tentatives. Veuillez réessayer dans une minute." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données de commande invalides." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const config = await getStoreConfig();
    const productIds = Array.from(new Set(data.items.map((i) => i.productId)));

    const [dbProducts, zone] = await Promise.all([
      prisma.product.findMany({
        where: { id: { in: productIds }, isPublished: true },
      }),
      prisma.deliveryZone.findFirst({
        where: { city: { equals: data.deliveryCity.trim(), mode: "insensitive" } },
      }),
    ]);

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    const requestedPerProduct = new Map<string, number>();

    let subtotalXaf = 0;
    const orderItemsData: {
      productId: string;
      productName: string;
      unitPriceXaf: number;
      extraFeeXaf: number;
      quantity: number;
      metalColor: string | null;
      sizeSpec: string | null;
      materialChoice: string | null;
      engravingText: string | null;
      engravingFont: string | null;
      symbolChoice: string | null;
      boxOption: string | null;
      customNotes: string | null;
    }[] = [];

    for (const item of data.items) {
      const dbProduct = productMap.get(item.productId);
      if (!dbProduct) {
        return NextResponse.json(
          { error: "Un des bijoux sélectionnés n'est plus disponible." },
          { status: 400 }
        );
      }

      const resolvedMetalColor =
        item.metalColor?.trim() || dbProduct.metalColors[0] || "Standard";
      const resolvedSizeSpec =
        item.sizeSpec?.trim() || dbProduct.availableSizes[0] || "Standard";
      const resolvedMaterialChoice =
        item.materialChoice?.trim() || dbProduct.materialOptions[0] || dbProduct.material;

      const prevRequested = requestedPerProduct.get(dbProduct.id) || 0;
      const newRequested = prevRequested + item.quantity;
      if (newRequested > dbProduct.stockQty) {
        return NextResponse.json(
          {
            error:
              dbProduct.stockQty === 0
                ? `« ${dbProduct.name} » est actuellement en rupture de stock.`
                : `Stock insuffisant pour « ${dbProduct.name} » (${dbProduct.stockQty} disponible(s)).`,
          },
          { status: 400 }
        );
      }
      requestedPerProduct.set(dbProduct.id, newRequested);

      const extraFeeXaf = computeFullCustomizationExtraFee({
        metalColor: resolvedMetalColor,
        materialChoice: resolvedMaterialChoice,
        boxOption: item.boxOption,
        velvetBoxFeeXaf: config.velvetBoxFeeXaf,
        giftBoxFeeXaf: config.giftBoxFeeXaf,
      });
      subtotalXaf += (dbProduct.priceXaf + extraFeeXaf) * item.quantity;

      orderItemsData.push({
        productId: dbProduct.id,
        productName: dbProduct.name,
        unitPriceXaf: dbProduct.priceXaf,
        extraFeeXaf,
        quantity: item.quantity,
        metalColor: dbProduct.isCustomizable ? resolvedMetalColor : item.metalColor?.trim() || null,
        sizeSpec: dbProduct.isCustomizable ? resolvedSizeSpec : item.sizeSpec?.trim() || null,
        materialChoice: dbProduct.isCustomizable
          ? resolvedMaterialChoice
          : item.materialChoice?.trim() || null,
        engravingText: item.engravingText?.trim() || null,
        engravingFont: item.engravingFont?.trim() || null,
        symbolChoice: item.symbolChoice?.trim() || null,
        boxOption: item.boxOption?.trim() || null,
        customNotes: item.customNotes?.trim() || null,
      });
    }

    const baseDeliveryFee = zone ? zone.feeXaf : config.defaultDeliveryFeeXaf;
    const deliveryFeeXaf =
      config.freeShippingThresholdXaf > 0 && subtotalXaf >= config.freeShippingThresholdXaf
        ? 0
        : baseDeliveryFee;

    const totalXaf = subtotalXaf + deliveryFeeXaf;
    const reference = generateReference("CMD");

    // Atomic creation + stock decrement
    const order = await prisma.$transaction(async (tx) => {
      for (const [prodId, qty] of requestedPerProduct.entries()) {
        const updated = await tx.product.updateMany({
          where: { id: prodId, stockQty: { gte: qty } },
          data: { stockQty: { decrement: qty } },
        });
        if (updated.count === 0) {
          throw new Error("STOCK_CONFLICT");
        }
      }

      return tx.order.create({
        data: {
          reference,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: data.customerEmail || null,
          deliveryCity: data.deliveryCity,
          deliveryAddress: data.deliveryAddress,
          paymentMethod: "CASH_ON_DELIVERY",
          subtotalXaf,
          deliveryFeeXaf,
          totalXaf,
          notes: data.notes || null,
          items: { create: orderItemsData },
        },
        include: { items: true },
      });
    });

    // Revalidate catalog stock state
    revalidatePath("/");
    revalidatePath("/catalogue");
    for (const p of dbProducts) {
      revalidatePath(`/bijoux/${p.slug}`);
    }

    // Fire-and-forget transactional emails
    await notifyNewOrder({
      adminEmail: config.contactEmail,
      reference: order.reference,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      deliveryCity: order.deliveryCity,
      deliveryAddress: order.deliveryAddress,
      totalXaf: order.totalXaf,
      itemsSummary: order.items.map(
        (it) =>
          `${it.quantity}x ${it.productName}${
            it.metalColor ? ` (${it.metalColor}, ${it.sizeSpec}, ${it.materialChoice})` : ""
          }${it.engravingText ? ` — Gravure : ${it.engravingText}` : ""}`
      ),
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "STOCK_CONFLICT") {
      return NextResponse.json(
        { error: "Le stock vient de changer sur un article. Veuillez rafraîchir votre panier." },
        { status: 409 }
      );
    }
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Impossible d'enregistrer la commande pour le moment." },
      { status: 500 }
    );
  }
}

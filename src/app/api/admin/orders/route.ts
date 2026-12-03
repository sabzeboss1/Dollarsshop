import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { generateReference } from "@/lib/utils";
import { computeFullCustomizationExtraFee } from "@/lib/pricing";
import { getStoreConfig } from "@/lib/settings";
import { recordAuditLog } from "@/lib/audit";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const body = await request.json();
    const {
      source = "WHATSAPP",
      customerName,
      customerPhone,
      customerEmail,
      deliveryCity,
      deliveryAddress,
      paymentMethod = "CASH_ON_DELIVERY",
      paymentStatus = "A_ENCAISSER",
      collectedMethod,
      amountPaidXaf = 0,
      discountXaf = 0,
      deliveryFeeXaf = 0,
      courierName,
      courierPhone,
      notes,
      items = [],
    } = body;

    if (!customerName || !customerPhone || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Client, téléphone et au moins un bijou sont requis." },
        { status: 400 }
      );
    }

    const config = await getStoreConfig();
    const productIds = Array.from(new Set(items.map((i: { productId: string }) => i.productId)));
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let subtotalXaf = 0;
    const requestedPerProduct = new Map<string, number>();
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
      boxOption: string | null;
      customNotes: string | null;
    }[] = [];

    for (const item of items) {
      const dbProduct = productMap.get(item.productId);
      if (!dbProduct) {
        return NextResponse.json({ error: "Bijou introuvable." }, { status: 400 });
      }
      const qty = Math.max(1, Number(item.quantity) || 1);
      const nextReq = (requestedPerProduct.get(dbProduct.id) || 0) + qty;
      if (nextReq > dbProduct.stockQty) {
        return NextResponse.json(
          { error: `Stock insuffisant pour « ${dbProduct.name} » (${dbProduct.stockQty} restants).` },
          { status: 400 }
        );
      }
      requestedPerProduct.set(dbProduct.id, nextReq);

      const extraFeeXaf = computeFullCustomizationExtraFee({
        metalColor: item.metalColor,
        materialChoice: item.materialChoice,
        boxOption: item.boxOption,
        velvetBoxFeeXaf: config.velvetBoxFeeXaf,
        giftBoxFeeXaf: config.giftBoxFeeXaf,
      });

      subtotalXaf += (dbProduct.priceXaf + extraFeeXaf) * qty;
      orderItemsData.push({
        productId: dbProduct.id,
        productName: dbProduct.name,
        unitPriceXaf: dbProduct.priceXaf,
        extraFeeXaf,
        quantity: qty,
        metalColor: item.metalColor || null,
        sizeSpec: item.sizeSpec || null,
        materialChoice: item.materialChoice || null,
        engravingText: item.engravingText || null,
        boxOption: item.boxOption || null,
        customNotes: item.customNotes || null,
      });
    }

    const cleanDiscount = Math.max(0, Number(discountXaf) || 0);
    const cleanDelivery = Math.max(0, Number(deliveryFeeXaf) || 0);
    const totalXaf = Math.max(0, subtotalXaf - cleanDiscount + cleanDelivery);
    const reference = generateReference("CMD");

    const order = await prisma.$transaction(async (tx) => {
      for (const [prodId, qty] of requestedPerProduct.entries()) {
        const res = await tx.product.updateMany({
          where: { id: prodId, stockQty: { gte: qty } },
          data: { stockQty: { decrement: qty } },
        });
        if (res.count === 0) throw new Error("STOCK_CONFLICT");
      }

      return tx.order.create({
        data: {
          reference,
          source,
          status: source === "BOUTIQUE" ? "LIVRE" : "CONFIRME",
          customerName: String(customerName).trim(),
          customerPhone: String(customerPhone).trim(),
          customerEmail: customerEmail ? String(customerEmail).trim() : null,
          deliveryCity: String(deliveryCity || "Boutique").trim(),
          deliveryAddress: String(deliveryAddress || "Retrait atelier / boutique").trim(),
          paymentMethod,
          paymentStatus,
          collectedMethod: collectedMethod || null,
          amountPaidXaf: Math.max(0, Number(amountPaidXaf) || 0),
          discountXaf: cleanDiscount,
          subtotalXaf,
          deliveryFeeXaf: cleanDelivery,
          totalXaf,
          courierName: courierName ? String(courierName).trim() : null,
          courierPhone: courierPhone ? String(courierPhone).trim() : null,
          notes: notes ? String(notes).trim() : null,
          items: { create: orderItemsData },
        },
      });
    });

    await recordAuditLog({
      session,
      action: "CREATION_COMMANDE_MANUELLE",
      targetType: "ORDER",
      targetRef: order.reference,
      details: `Source: ${source} • Total: ${totalXaf} FCFA`,
    });

    revalidatePath("/");
    revalidatePath("/catalogue");
    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/orders error:", err);
    return NextResponse.json({ error: "Erreur de création de la commande." }, { status: 500 });
  }
}

import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createOrderSchema } from "@/lib/validators";
import { generateReference } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getStoreConfig } from "@/lib/settings";
import { computeFullCustomizationExtraFee } from "@/lib/pricing";
import { notifyNewOrder } from "@/lib/mail";
import { computeDeliveryEstimate } from "@/server/modules/delivery/delivery.service";
import { queueOrderStatusSms } from "@/server/modules/notifications/sms.service";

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
        include: { customFields: true },
      }),
      prisma.deliveryZone.findFirst({
        where: { city: { equals: data.deliveryCity.trim(), mode: "insensitive" } },
      }),
    ]);

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));
    const requestedPerProduct = new Map<string, number>();

    let subtotalXaf = 0;
    let maxEstMinDate: Date | null = null;
    let maxEstMaxDate: Date | null = null;
    let formattedDeliveryRange: string | null = null;
    let hasEngravingOrPrint = false;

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
      customValues: Record<string, string> | undefined;
      estimatedDeliveryLabel: string | null;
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

      // Compute customFields fees & extraDays
      let customFieldsFee = 0;
      let customFieldsDays = 0;
      const itemCustomVals = item.customValues || {};
      for (const cf of dbProduct.customFields) {
        const val = itemCustomVals[cf.label]?.trim();
        if (val) {
          customFieldsFee += cf.extraFeeXaf;
          customFieldsDays += cf.extraDays;
        }
      }

      if (
        item.engravingText?.trim() ||
        dbProduct.fabricationType === "GRAVURE_LASER" ||
        dbProduct.fabricationType === "IMPRESSION" ||
        dbProduct.fabricationType === "SUR_MESURE"
      ) {
        hasEngravingOrPrint = true;
      }

      const estimate = computeDeliveryEstimate({
        product: {
          fabricationType: dbProduct.fabricationType,
          productionMinDays: dbProduct.productionMinDays,
          productionMaxDays: dbProduct.productionMaxDays,
          engravingExtraDays: dbProduct.engravingExtraDays,
          hasEngraving: Boolean(item.engravingText?.trim()),
          customFieldsExtraDays: customFieldsDays,
        },
        zoneMinDays: zone?.minDays ?? 1,
        zoneMaxDays: zone?.maxDays ?? 2,
        config: {
          orderCutoffHour: config.orderCutoffHour,
          defaultLaserMinDays: config.defaultLaserMinDays,
          defaultLaserMaxDays: config.defaultLaserMaxDays,
          defaultPrintMinDays: config.defaultPrintMinDays,
          defaultPrintMaxDays: config.defaultPrintMaxDays,
          defaultBespokeMinDays: config.defaultBespokeMinDays,
          defaultBespokeMaxDays: config.defaultBespokeMaxDays,
        },
      });

      if (!maxEstMaxDate || estimate.estimatedMaxDate > maxEstMaxDate) {
        maxEstMinDate = estimate.estimatedMinDate;
        maxEstMaxDate = estimate.estimatedMaxDate;
        formattedDeliveryRange = estimate.formattedRange;
      }

      const extraFeeXaf =
        computeFullCustomizationExtraFee({
          metalColor: resolvedMetalColor,
          materialChoice: resolvedMaterialChoice,
          boxOption: item.boxOption,
          velvetBoxFeeXaf: config.velvetBoxFeeXaf,
          giftBoxFeeXaf: config.giftBoxFeeXaf,
        }) + customFieldsFee;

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
        customValues:
          Object.keys(itemCustomVals).length > 0 ? itemCustomVals : undefined,
        estimatedDeliveryLabel: `${data.deliveryCity.trim()} : ${estimate.formattedRange}`,
      });
    }

    const baseDeliveryFee = zone ? zone.feeXaf : config.defaultDeliveryFeeXaf;
    const deliveryFeeXaf =
      config.freeShippingThresholdXaf > 0 && subtotalXaf >= config.freeShippingThresholdXaf
        ? 0
        : baseDeliveryFee;

    const totalXaf = subtotalXaf + deliveryFeeXaf;
    const reference = generateReference("CMD");
    const requiresOnlinePayment =
      data.paymentChoice === "MOBILE_MONEY" ||
      (config.requireDepositOnEngraving && hasEngravingOrPrint);

    const paymentExpiresAt = requiresOnlinePayment
      ? new Date(Date.now() + (config.paymentExpiryHours || 24) * 3600 * 1000)
      : null;

    const courierToken = crypto.randomBytes(10).toString("hex");
    const proofToken = hasEngravingOrPrint ? crypto.randomBytes(10).toString("hex") : null;

    const order = await prisma.$transaction(async (tx) => {
      for (const [productId, qty] of requestedPerProduct.entries()) {
        await tx.product.update({
          where: { id: productId },
          data: { stockQty: { decrement: qty } },
        });
      }

      return tx.order.create({
        data: {
          reference,
          courierToken,
          proofToken,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: data.customerEmail || null,
          deliveryCity: data.deliveryCity,
          deliveryAddress: data.deliveryAddress,
          paymentMethod: requiresOnlinePayment ? "MOBILE_MONEY" : "CASH_ON_DELIVERY",
          subtotalXaf,
          deliveryFeeXaf,
          totalXaf,
          estimatedDeliveryMin: maxEstMinDate,
          estimatedDeliveryMax: maxEstMaxDate,
          paymentExpiresAt,
          notes: data.notes || null,
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });
    });

    await Promise.all([
      notifyNewOrder({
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
              it.engravingText ? ` (Gravure: ${it.engravingText})` : ""
            }`
        ),
      }),
      queueOrderStatusSms({
        phone: order.customerPhone,
        customerName: order.customerName,
        reference: order.reference,
        status: "NOUVEAU",
        estimatedRange: formattedDeliveryRange,
      }),
    ]);

    revalidatePath("/");
    revalidatePath("/catalogue");

    return NextResponse.json(
      {
        order,
        requiresOnlinePayment,
        estimatedDeliveryRange: formattedDeliveryRange,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre commande pour le moment." },
      { status: 500 }
    );
  }
}

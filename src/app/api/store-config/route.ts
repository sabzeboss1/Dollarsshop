import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStoreConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const [config, zones] = await Promise.all([
    getStoreConfig(),
    prisma.deliveryZone.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({
    whatsappNumber: config.whatsappNumber,
    freeShippingThresholdXaf: config.freeShippingThresholdXaf,
    defaultDeliveryFeeXaf: config.defaultDeliveryFeeXaf,
    velvetBoxFeeXaf: config.velvetBoxFeeXaf,
    giftBoxFeeXaf: config.giftBoxFeeXaf,
    deliveryNote: config.deliveryNote,
    omMerchantCode: config.omMerchantCode,
    omMerchantName: config.omMerchantName,
    momoMerchantCode: config.momoMerchantCode,
    momoMerchantName: config.momoMerchantName,
    engravingDepositPercent: config.engravingDepositPercent,
    requireDepositOnEngraving: config.requireDepositOnEngraving,
    orderCutoffHour: config.orderCutoffHour,
    defaultLaserMinDays: config.defaultLaserMinDays,
    defaultLaserMaxDays: config.defaultLaserMaxDays,
    defaultPrintMinDays: config.defaultPrintMinDays,
    defaultPrintMaxDays: config.defaultPrintMaxDays,
    defaultBespokeMinDays: config.defaultBespokeMinDays,
    defaultBespokeMaxDays: config.defaultBespokeMaxDays,
    zones: zones.map((z) => ({
      id: z.id,
      city: z.city,
      feeXaf: z.feeXaf,
      estimatedDelay: z.estimatedDelay,
      minDays: z.minDays,
      maxDays: z.maxDays,
    })),
  });
}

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
    zones: zones.map((z) => ({
      id: z.id,
      city: z.city,
      feeXaf: z.feeXaf,
      estimatedDelay: z.estimatedDelay,
    })),
  });
}

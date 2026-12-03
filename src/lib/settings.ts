import { prisma } from "./prisma";

export interface StoreConfig {
  brandName: string;
  logoUrl: string;
  whatsappNumber: string;
  contactEmail: string;
  contactPhone: string;
  atelierCity: string;
  deliveryNote: string;
  rccmNumber: string | null;
  niuNumber: string | null;
  freeShippingThresholdXaf: number;
  defaultDeliveryFeeXaf: number;
  velvetBoxFeeXaf: number;
  giftBoxFeeXaf: number;
  gscVerification: string | null;
  gaMeasurementId: string | null;
  metaPixelId: string | null;
}

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  brandName: "Dollars Bijoux - DB Industrie",
  logoUrl: "/images/logo.png",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "237600000000",
  contactEmail: "contact@dollarsbijoux.com",
  contactPhone: "+237 6 00 00 00 00",
  atelierCity: "Douala, Cameroun",
  deliveryNote: "Expédition rapide et paiement à la livraison dans la sous-région.",
  rccmNumber: null,
  niuNumber: null,
  freeShippingThresholdXaf: 40000,
  defaultDeliveryFeeXaf: 2500,
  velvetBoxFeeXaf: 3000,
  giftBoxFeeXaf: 4500,
  gscVerification: null,
  gaMeasurementId: null,
  metaPixelId: null,
};

export async function getStoreConfig(): Promise<StoreConfig> {
  try {
    const setting = await prisma.storeSetting.findUnique({ where: { id: "default" } });
    if (!setting) return DEFAULT_STORE_CONFIG;
    return {
      brandName: setting.brandName,
      logoUrl: setting.logoUrl,
      whatsappNumber: setting.whatsappNumber,
      contactEmail: setting.contactEmail,
      contactPhone: setting.contactPhone,
      atelierCity: setting.atelierCity,
      deliveryNote: setting.deliveryNote,
      rccmNumber: setting.rccmNumber,
      niuNumber: setting.niuNumber,
      freeShippingThresholdXaf: setting.freeShippingThresholdXaf,
      defaultDeliveryFeeXaf: setting.defaultDeliveryFeeXaf,
      velvetBoxFeeXaf: setting.velvetBoxFeeXaf,
      giftBoxFeeXaf: setting.giftBoxFeeXaf,
      gscVerification: setting.gscVerification,
      gaMeasurementId: setting.gaMeasurementId,
      metaPixelId: setting.metaPixelId,
    };
  } catch {
    return DEFAULT_STORE_CONFIG;
  }
}

export function computeBoxExtraFee(boxOption: string | undefined, config: Pick<StoreConfig, "velvetBoxFeeXaf" | "giftBoxFeeXaf">): number {
  if (!boxOption) return 0;
  const lower = boxOption.toLowerCase();
  if (lower.includes("velours")) return config.velvetBoxFeeXaf;
  if (lower.includes("coffret cadeau")) return config.giftBoxFeeXaf;
  return 0;
}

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
  // Mobile Money manuel & règles paiement
  omMerchantCode: string | null;
  omMerchantName: string | null;
  omUssdTemplate: string;
  momoMerchantCode: string | null;
  momoMerchantName: string | null;
  momoUssdTemplate: string;
  paymentExpiryHours: number;
  engravingDepositPercent: number;
  requireDepositOnEngraving: boolean;
  // Délais fabrication
  orderCutoffHour: number;
  defaultLaserMinDays: number;
  defaultLaserMaxDays: number;
  defaultPrintMinDays: number;
  defaultPrintMaxDays: number;
  defaultBespokeMinDays: number;
  defaultBespokeMaxDays: number;
  smsProvider: string;
}

export const DEFAULT_STORE_CONFIG: StoreConfig = {
  brandName: "Dollars Bijoux - DB Industrie",
  logoUrl: "/images/logo.png",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "237600000000",
  contactEmail: "direction@dollarsbijoux.com",
  contactPhone: "+237 694 57 76 71",
  atelierCity: "Yaoundé & Douala, Cameroun",
  deliveryNote: "Expédition rapide et paiement sécurisé dans la sous-région.",
  rccmNumber: null,
  niuNumber: null,
  freeShippingThresholdXaf: 40000,
  defaultDeliveryFeeXaf: 2500,
  velvetBoxFeeXaf: 3000,
  giftBoxFeeXaf: 4500,
  gscVerification: null,
  gaMeasurementId: null,
  metaPixelId: null,
  omMerchantCode: "699000000",
  omMerchantName: "DOLLARS BIJOUX DB INDUSTRIE",
  omUssdTemplate: "#150*47*{code}*{amount}#",
  momoMerchantCode: "677000000",
  momoMerchantName: "DOLLARS BIJOUX DB INDUSTRIE",
  momoUssdTemplate: "*126*1*{code}*{amount}#",
  paymentExpiryHours: 24,
  engravingDepositPercent: 70,
  requireDepositOnEngraving: true,
  orderCutoffHour: 14,
  defaultLaserMinDays: 1,
  defaultLaserMaxDays: 2,
  defaultPrintMinDays: 2,
  defaultPrintMaxDays: 3,
  defaultBespokeMinDays: 5,
  defaultBespokeMaxDays: 10,
  smsProvider: "MANUAL",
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
      omMerchantCode: setting.omMerchantCode,
      omMerchantName: setting.omMerchantName,
      omUssdTemplate: setting.omUssdTemplate,
      momoMerchantCode: setting.momoMerchantCode,
      momoMerchantName: setting.momoMerchantName,
      momoUssdTemplate: setting.momoUssdTemplate,
      paymentExpiryHours: setting.paymentExpiryHours,
      engravingDepositPercent: setting.engravingDepositPercent,
      requireDepositOnEngraving: setting.requireDepositOnEngraving,
      orderCutoffHour: setting.orderCutoffHour,
      defaultLaserMinDays: setting.defaultLaserMinDays,
      defaultLaserMaxDays: setting.defaultLaserMaxDays,
      defaultPrintMinDays: setting.defaultPrintMinDays,
      defaultPrintMaxDays: setting.defaultPrintMaxDays,
      defaultBespokeMinDays: setting.defaultBespokeMinDays,
      defaultBespokeMaxDays: setting.defaultBespokeMaxDays,
      smsProvider: setting.smsProvider,
    };
  } catch {
    return DEFAULT_STORE_CONFIG;
  }
}

export function computeBoxExtraFee(
  boxOption: string | undefined,
  config: Pick<StoreConfig, "velvetBoxFeeXaf" | "giftBoxFeeXaf">
): number {
  if (!boxOption) return 0;
  const lower = boxOption.toLowerCase();
  if (lower.includes("velours")) return config.velvetBoxFeeXaf;
  if (lower.includes("coffret cadeau")) return config.giftBoxFeeXaf;
  return 0;
}

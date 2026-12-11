import type { FabricationType } from "@prisma/client";

export interface DeliveryDefaultsConfig {
  orderCutoffHour: number;
  defaultLaserMinDays: number;
  defaultLaserMaxDays: number;
  defaultPrintMinDays: number;
  defaultPrintMaxDays: number;
  defaultBespokeMinDays: number;
  defaultBespokeMaxDays: number;
}

export const DEFAULT_DELIVERY_CONFIG: DeliveryDefaultsConfig = {
  orderCutoffHour: 14,
  defaultLaserMinDays: 1,
  defaultLaserMaxDays: 2,
  defaultPrintMinDays: 2,
  defaultPrintMaxDays: 3,
  defaultBespokeMinDays: 5,
  defaultBespokeMaxDays: 10,
};

export interface ProductTimingInput {
  fabricationType: FabricationType;
  productionMinDays?: number;
  productionMaxDays?: number;
  engravingExtraDays?: number;
  hasEngraving?: boolean;
  customFieldsExtraDays?: number;
}

export interface DeliveryEstimateResult {
  productionMinDays: number;
  productionMaxDays: number;
  shippingMinDays: number;
  shippingMaxDays: number;
  totalMinDays: number;
  totalMaxDays: number;
  estimatedMinDate: Date;
  estimatedMaxDate: Date;
  formattedRange: string;
  badgeLabel: string;
}

const SHORT_DAYS_FR = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const SHORT_MONTHS_FR = [
  "jan.",
  "fév.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
];

export function formatShortFrDate(date: Date): string {
  return `${SHORT_DAYS_FR[date.getDay()]} ${date.getDate()} ${SHORT_MONTHS_FR[date.getMonth()]}`;
}

export function addBusinessDays(start: Date, businessDays: number, cutoffHour = 14): Date {
  const result = new Date(start.getTime());
  // If ordered after cutoff hour, production starts next business day
  let daysToAdd = Math.max(0, businessDays);
  if (result.getHours() >= cutoffHour) {
    daysToAdd += 1;
  }

  while (daysToAdd > 0) {
    result.setDate(result.getDate() + 1);
    // Sunday (0) is non-working; Saturday is working in Cameroon retail/atelier
    if (result.getDay() !== 0) {
      daysToAdd -= 1;
    }
  }
  return result;
}

export function resolveProductionDays(
  product: ProductTimingInput,
  cfg: DeliveryDefaultsConfig = DEFAULT_DELIVERY_CONFIG
): { min: number; max: number; badgeLabel: string } {
  let min = product.productionMinDays ?? 0;
  let max = product.productionMaxDays ?? 0;

  if (min === 0 && max === 0) {
    switch (product.fabricationType) {
      case "GRAVURE_LASER":
        min = cfg.defaultLaserMinDays;
        max = cfg.defaultLaserMaxDays;
        break;
      case "IMPRESSION":
        min = cfg.defaultPrintMinDays;
        max = cfg.defaultPrintMaxDays;
        break;
      case "SUR_MESURE":
        min = cfg.defaultBespokeMinDays;
        max = cfg.defaultBespokeMaxDays;
        break;
      case "PRET_A_EXPEDIER":
      default:
        min = 0;
        max = 0;
        break;
    }
  }

  const engravingExtra =
    product.hasEngraving && product.fabricationType === "PRET_A_EXPEDIER"
      ? product.engravingExtraDays ?? 1
      : 0;

  const customExtra = Math.max(0, product.customFieldsExtraDays ?? 0);

  min += engravingExtra + customExtra;
  max += engravingExtra + customExtra;

  let badgeLabel = "Prêt à expédier";
  if (product.fabricationType === "SUR_MESURE") {
    badgeLabel = `Sur mesure (${min}-${max} j)`;
  } else if (product.fabricationType === "IMPRESSION") {
    badgeLabel = `Impression (${min}-${max} j)`;
  } else if (product.fabricationType === "GRAVURE_LASER" || engravingExtra > 0) {
    badgeLabel = max <= 1 ? "Gravé en 24h" : `Gravure laser (${min}-${max} j)`;
  }

  return { min, max, badgeLabel };
}

export function computeDeliveryEstimate(params: {
  product: ProductTimingInput;
  zoneMinDays?: number;
  zoneMaxDays?: number;
  config?: DeliveryDefaultsConfig;
  now?: Date;
}): DeliveryEstimateResult {
  const cfg = params.config || DEFAULT_DELIVERY_CONFIG;
  const now = params.now || new Date();
  const prod = resolveProductionDays(params.product, cfg);
  const shippingMinDays = Math.max(1, params.zoneMinDays ?? 1);
  const shippingMaxDays = Math.max(shippingMinDays, params.zoneMaxDays ?? 2);

  const totalMinDays = prod.min + shippingMinDays;
  const totalMaxDays = prod.max + shippingMaxDays;

  const estimatedMinDate = addBusinessDays(now, totalMinDays, cfg.orderCutoffHour);
  const estimatedMaxDate = addBusinessDays(now, totalMaxDays, cfg.orderCutoffHour);

  const minLabel = formatShortFrDate(estimatedMinDate);
  const maxLabel = formatShortFrDate(estimatedMaxDate);
  const formattedRange =
    minLabel === maxLabel ? `le ${minLabel}` : `entre le ${minLabel} et le ${maxLabel}`;

  return {
    productionMinDays: prod.min,
    productionMaxDays: prod.max,
    shippingMinDays,
    shippingMaxDays,
    totalMinDays,
    totalMaxDays,
    estimatedMinDate,
    estimatedMaxDate,
    formattedRange,
    badgeLabel: prod.badgeLabel,
  };
}

export function getFabricationLabel(type: FabricationType): string {
  switch (type) {
    case "GRAVURE_LASER":
      return "Gravure laser";
    case "IMPRESSION":
      return "Impression personnalisée";
    case "SUR_MESURE":
      return "Fabrication sur mesure";
    case "PRET_A_EXPEDIER":
    default:
      return "Prêt à expédier";
  }
}

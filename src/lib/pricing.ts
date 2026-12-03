import { formatXaf } from "./utils";

/**
 * Extracts a (+XXXX) price modifier in XAF from an option string if present.
 * Example: "Argent Massif 925 (+25000)" -> { label: "Argent Massif 925", extraXaf: 25000 }
 */
export function parseOptionModifier(rawOption: string | undefined | null): {
  label: string;
  extraXaf: number;
} {
  if (!rawOption) return { label: "", extraXaf: 0 };
  const match = rawOption.match(/^(.*?)\s*\(\+\s*(\d[\d\s]*)\s*(?:FCFA|XAF)?\s*\)\s*$/i);
  if (!match) {
    return { label: rawOption.trim(), extraXaf: 0 };
  }
  const cleanDigits = match[2].replace(/\s+/g, "");
  const extraXaf = Number.parseInt(cleanDigits, 10) || 0;
  return {
    label: match[1].trim(),
    extraXaf,
  };
}

export function formatOptionDisplay(rawOption: string): string {
  const { label, extraXaf } = parseOptionModifier(rawOption);
  if (extraXaf <= 0) return rawOption;
  return `${label} (+${formatXaf(extraXaf)})`;
}

export function computeFullCustomizationExtraFee(params: {
  metalColor?: string | null;
  materialChoice?: string | null;
  boxOption?: string | null;
  velvetBoxFeeXaf: number;
  giftBoxFeeXaf: number;
}): number {
  const colorExtra = parseOptionModifier(params.metalColor).extraXaf;
  const materialExtra = parseOptionModifier(params.materialChoice).extraXaf;

  let boxExtra = 0;
  if (params.boxOption) {
    const lower = params.boxOption.toLowerCase();
    if (lower.includes("velours")) boxExtra = params.velvetBoxFeeXaf;
    else if (lower.includes("coffret cadeau")) boxExtra = params.giftBoxFeeXaf;
  }

  return colorExtra + materialExtra + boxExtra;
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatXaf(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} FCFA`;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateReference(prefix: "CMD" | "DEV" | "ECH" | "MET" | "PAY"): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const ts = Date.now().toString().slice(-3);
  return `${prefix}-${year}-${rand}${ts}`;
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://dollarsbijoux.catalogue.cm").replace(
    /\/$/,
    ""
  );
}

export function buildWhatsAppLink(message: string, customPhone?: string): string {
  const phone = (
    customPhone ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    "237694577671"
  ).replace(/[^\d]/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

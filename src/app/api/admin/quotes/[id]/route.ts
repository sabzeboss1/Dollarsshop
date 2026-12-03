import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const VALID_STATUSES = [
  "NOUVEAU",
  "EN_ETUDE",
  "ECHANTILLON_EN_COURS",
  "ECHANTILLON_LIVRE",
  "DEVIS_ENVOYE",
  "VALIDE",
  "REFUSE",
] as const;

const quoteLineSchema = z.object({
  description: z.string().trim().min(1).max(220),
  quantity: z.coerce.number().int().min(1).max(100000),
  unitPriceXaf: z.coerce.number().int().min(0).max(50000000),
});

const patchQuoteSchema = z.object({
  status: z.enum(VALID_STATUSES).optional(),
  adminNotes: z.string().max(3000).optional(),
  quoteLines: z.array(quoteLineSchema).max(40).optional(),
  setupFeeXaf: z.coerce.number().int().min(0).max(50000000).optional(),
  discountPercent: z.coerce.number().int().min(0).max(90).optional(),
  depositPercent: z.coerce.number().int().min(0).max(100).optional(),
  depositPaidXaf: z.coerce.number().int().min(0).max(200000000).optional(),
  validityDays: z.coerce.number().int().min(1).max(365).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { id } = await context.params;
  const rawBody = await request.json();
  const parsed = patchQuoteSchema.safeParse(rawBody);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données de devis invalides.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.quoteRequest.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Dossier introuvable." }, { status: 404 });
  }

  const data = parsed.data;

  // Recompute quotedTotalXaf server-side whenever quoteLines or fees/discounts are updated
  const lines =
    data.quoteLines ??
    (Array.isArray(existing.quoteLines)
      ? (existing.quoteLines as { description: string; quantity: number; unitPriceXaf: number }[])
      : null);

  const setupFeeXaf = data.setupFeeXaf ?? existing.setupFeeXaf;
  const discountPercent = data.discountPercent ?? existing.discountPercent;

  let quotedTotalXaf = existing.quotedTotalXaf;
  if (lines) {
    const linesSubtotal = lines.reduce((sum, l) => sum + l.quantity * l.unitPriceXaf, 0);
    const discountedLines = Math.round(linesSubtotal * (1 - discountPercent / 100));
    quotedTotalXaf = Math.max(0, discountedLines + setupFeeXaf);
  }

  const quote = await prisma.quoteRequest.update({
    where: { id },
    data: {
      ...(data.status ? { status: data.status } : {}),
      ...(typeof data.adminNotes === "string" ? { adminNotes: data.adminNotes } : {}),
      ...(data.quoteLines ? { quoteLines: data.quoteLines } : {}),
      ...(typeof data.setupFeeXaf === "number" ? { setupFeeXaf: data.setupFeeXaf } : {}),
      ...(typeof data.discountPercent === "number" ? { discountPercent: data.discountPercent } : {}),
      ...(typeof data.depositPercent === "number" ? { depositPercent: data.depositPercent } : {}),
      ...(typeof data.depositPaidXaf === "number" ? { depositPaidXaf: data.depositPaidXaf } : {}),
      ...(typeof data.validityDays === "number" ? { validityDays: data.validityDays } : {}),
      quotedTotalXaf,
    },
  });

  await recordAuditLog({
    session,
    action: data.quoteLines ? "UPDATE_PROFORMA" : "UPDATE_QUOTE",
    targetType: "QuoteRequest",
    targetRef: quote.reference,
    details: `Statut: ${quote.status} | Total devis: ${quote.quotedTotalXaf} FCFA | Acompte reçu: ${quote.depositPaidXaf} FCFA`,
  });

  return NextResponse.json({ quote });
}

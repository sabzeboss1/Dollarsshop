import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const approveSchema = z.object({
  signerName: z.string().trim().min(2, "Indiquez votre nom complet.").max(120),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ reference: string }> }
) {
  const { reference } = await context.params;
  const quote = await prisma.quoteRequest.findUnique({
    where: { reference: reference.trim().toUpperCase() },
  });

  if (!quote) {
    return NextResponse.json({ error: "Devis introuvable." }, { status: 404 });
  }

  const body = await request.json();
  const parsed = approveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Signature invalide." },
      { status: 400 }
    );
  }

  const updated = await prisma.quoteRequest.update({
    where: { id: quote.id },
    data: {
      approvedByClientAt: new Date(),
      approvedByClientName: parsed.data.signerName,
      status: quote.status === "DEVIS_ENVOYE" ? "VALIDE" : quote.status,
    },
  });

  return NextResponse.json({ quote: updated });
}

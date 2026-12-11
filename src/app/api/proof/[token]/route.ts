import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const respondSchema = z.object({
  decision: z.enum(["APPROUVE", "MODIFICATION_DEMANDEE"]),
  clientComment: z.string().trim().max(800).optional().or(z.literal("")),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const proof = await prisma.proofApproval.findUnique({ where: { token } });
  if (!proof) {
    return NextResponse.json({ error: "Lien Bon à Graver introuvable." }, { status: 404 });
  }

  const body = await request.json();
  const parsed = respondSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Décision invalide." }, { status: 400 });
  }

  if (
    parsed.data.decision === "MODIFICATION_DEMANDEE" &&
    (!parsed.data.clientComment || parsed.data.clientComment.trim().length < 4)
  ) {
    return NextResponse.json(
      { error: "Veuillez préciser la modification souhaitée pour l'atelier." },
      { status: 400 }
    );
  }

  const updated = await prisma.proofApproval.update({
    where: { id: proof.id },
    data: {
      status: parsed.data.decision,
      clientComment: parsed.data.clientComment || null,
      respondedAt: new Date(),
    },
  });

  if (parsed.data.decision === "APPROUVE") {
    if (proof.professionOrderId) {
      await prisma.professionOrder.update({
        where: { id: proof.professionOrderId },
        data: { status: "BON_A_GRAVER_VALIDE" },
      });
    } else if (proof.orderId) {
      await prisma.order.update({
        where: { id: proof.orderId },
        data: { status: "EN_PREPARATION" },
      });
    }
  }

  return NextResponse.json({ proof: updated });
}

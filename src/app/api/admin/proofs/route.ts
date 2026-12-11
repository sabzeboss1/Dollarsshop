import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/utils";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";
import { queueSms } from "@/server/modules/notifications/sms.service";

const createProofSchema = z.object({
  targetKind: z.enum(["ORDER", "PROFESSION"]),
  targetId: z.string().min(1),
  mockupUrl: z.string().trim().min(1),
  atelierNote: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function POST(request: NextRequest) {
  try {
    await requireAdminPermission("ATELIER_MANAGE");
    const body = await request.json();
    const parsed = createProofSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Maquette invalide." }, { status: 400 });
    }

    const d = parsed.data;
    const token = crypto.randomBytes(12).toString("hex");
    let targetReference = "";
    let phone = "";

    if (d.targetKind === "ORDER") {
      const order = await prisma.order.findUnique({ where: { id: d.targetId } });
      if (!order) return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
      targetReference = order.reference;
      phone = order.customerPhone;
    } else {
      const prof = await prisma.professionOrder.findUnique({ where: { id: d.targetId } });
      if (!prof) return NextResponse.json({ error: "Dossier introuvable." }, { status: 404 });
      targetReference = prof.reference;
      phone = prof.customerPhone;
    }

    const count = await prisma.proofApproval.count({ where: { targetReference } });
    const proof = await prisma.proofApproval.create({
      data: {
        token,
        targetReference,
        version: count + 1,
        mockupUrl: d.mockupUrl,
        atelierNote: d.atelierNote || null,
        ...(d.targetKind === "ORDER" ? { orderId: d.targetId } : { professionOrderId: d.targetId }),
      },
    });

    if (d.targetKind === "PROFESSION") {
      await prisma.professionOrder.update({
        where: { id: d.targetId },
        data: { status: "MAQUETTE_ENVOYEE", proofToken: token },
      });
    } else {
      await prisma.order.update({
        where: { id: d.targetId },
        data: { proofToken: token },
      });
    }

    const proofUrl = `${getSiteUrl()}/bon-a-graver/${token}`;
    await queueSms({
      phone,
      category: "BON_A_GRAVER",
      targetReference,
      body: `Dollars Bijoux : Votre Bon à Graver v${proof.version} (${targetReference}) est prêt ! Consultez et validez-le en ligne ici : ${proofUrl}`,
    });

    return NextResponse.json({ proof, url: proofUrl }, { status: 201 });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur création Bon à Graver." }, { status: 500 });
  }
}

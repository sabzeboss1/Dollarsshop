import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const VALID_STATUSES = [
  "NOUVEAU",
  "MAQUETTE_ENVOYEE",
  "BON_A_GRAVER_VALIDE",
  "EN_GRAVURE",
  "EN_LIVRAISON",
  "LIVRE",
  "ANNULE",
] as const;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { id } = await context.params;
  const body = await request.json();

  if (body.status && !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }

  // Toggle member depositPaid if requested
  if (typeof body.toggleMemberDepositId === "string") {
    const member = await prisma.professionRosterMember.findUnique({
      where: { id: body.toggleMemberDepositId },
    });
    if (member && member.professionOrderId === id) {
      await prisma.professionRosterMember.update({
        where: { id: member.id },
        data: { depositPaid: !member.depositPaid },
      });
    }
    const order = await prisma.professionOrder.findUnique({
      where: { id },
      include: { rosterMembers: { orderBy: { createdAt: "asc" } } },
    });
    return NextResponse.json({ order });
  }

  // Delete member if requested
  if (typeof body.deleteMemberId === "string") {
    await prisma.professionRosterMember.deleteMany({
      where: { id: body.deleteMemberId, professionOrderId: id },
    });
    const order = await prisma.professionOrder.findUnique({
      where: { id },
      include: { rosterMembers: { orderBy: { createdAt: "asc" } } },
    });
    return NextResponse.json({ order });
  }

  const existing = await prisma.professionOrder.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Dossier introuvable." }, { status: 404 });
  }

  const nextToken =
    body.generateRosterToken && !existing.rosterToken
      ? crypto.randomBytes(12).toString("hex")
      : undefined;

  const order = await prisma.professionOrder.update({
    where: { id },
    data: {
      ...(body.status ? { status: body.status } : {}),
      ...(typeof body.adminNotes === "string" ? { adminNotes: body.adminNotes } : {}),
      ...(typeof body.agreedTotalXaf === "number"
        ? { agreedTotalXaf: Math.max(0, Math.round(body.agreedTotalXaf)) }
        : {}),
      ...(typeof body.depositPaidXaf === "number"
        ? { depositPaidXaf: Math.max(0, Math.round(body.depositPaidXaf)) }
        : {}),
      ...(nextToken ? { rosterToken: nextToken } : {}),
    },
    include: { rosterMembers: { orderBy: { createdAt: "asc" } } },
  });

  await recordAuditLog({
    session,
    action: "UPDATE_PROFESSION_ORDER",
    targetType: "ProfessionOrder",
    targetRef: order.reference,
    details: `Statut: ${order.status} | Total convenu: ${order.agreedTotalXaf} FCFA | Acompte: ${order.depositPaidXaf} FCFA`,
  });

  return NextResponse.json({ order });
}

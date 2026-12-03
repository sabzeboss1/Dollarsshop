import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const memberInputSchema = z.object({
  memberName: z.string().trim().min(2, "Le nom du membre est requis.").max(120),
  titleOrGrade: z.string().trim().max(80).optional().default(""),
  sizeSpec: z.string().trim().min(1, "La taille est requise.").max(80),
  engravingText: z.string().trim().min(1, "Le texte à graver est requis.").max(140),
  phone: z.string().trim().max(40).optional().default(""),
});

const postRosterSchema = z.union([
  z.object({ member: memberInputSchema }),
  z.object({ members: z.array(memberInputSchema).min(1).max(250) }),
]);

function maskPhone(phone: string | null): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  if (trimmed.length <= 4) return "****";
  return `${trimmed.slice(0, 3)}***${trimmed.slice(-2)}`;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  if (!token || token.length < 10) {
    return NextResponse.json({ error: "Lien invalide." }, { status: 404 });
  }

  const order = await prisma.professionOrder.findUnique({
    where: { rosterToken: token },
    include: {
      rosterMembers: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Dossier introuvable." }, { status: 404 });
  }

  return NextResponse.json({
    reference: order.reference,
    professionName: order.professionName,
    organizationOrSchool: order.organizationOrSchool,
    productName: order.productName,
    quantity: order.quantity,
    metalColor: order.metalColor,
    materialChoice: order.materialChoice,
    emblemChoice: order.emblemChoice,
    promotionYear: order.promotionYear,
    status: order.status,
    members: order.rosterMembers.map((m) => ({
      id: m.id,
      memberName: m.memberName,
      titleOrGrade: m.titleOrGrade,
      sizeSpec: m.sizeSpec,
      engravingText: m.engravingText,
      maskedPhone: maskPhone(m.phone),
      depositPaid: m.depositPaid,
      createdAt: m.createdAt,
    })),
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`roster:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop d'inscriptions rapprochées. Veuillez patienter une minute." },
      { status: 429 }
    );
  }

  const { token } = await context.params;
  if (!token || token.length < 10) {
    return NextResponse.json({ error: "Lien de promotion invalide." }, { status: 404 });
  }

  const order = await prisma.professionOrder.findUnique({
    where: { rosterToken: token },
    include: { _count: { select: { rosterMembers: true } } },
  });

  if (!order) {
    return NextResponse.json({ error: "Dossier de promotion introuvable." }, { status: 404 });
  }

  if (order.status === "LIVRE" || order.status === "ANNULE") {
    return NextResponse.json(
      { error: "Les inscriptions sur ce dossier sont clôturées." },
      { status: 400 }
    );
  }

  const raw = await request.json();
  const parsed = postRosterSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Données membre invalides." },
      { status: 400 }
    );
  }

  const list = "members" in parsed.data ? parsed.data.members : [parsed.data.member];

  if (order._count.rosterMembers + list.length > 500) {
    return NextResponse.json(
      { error: "Capacité maximale de la liste atteinte (500 membres)." },
      { status: 400 }
    );
  }

  await prisma.professionRosterMember.createMany({
    data: list.map((m) => ({
      professionOrderId: order.id,
      memberName: m.memberName,
      titleOrGrade: m.titleOrGrade || null,
      sizeSpec: m.sizeSpec,
      engravingText: m.engravingText,
      phone: m.phone || null,
    })),
  });

  const updatedMembers = await prisma.professionRosterMember.findMany({
    where: { professionOrderId: order.id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(
    {
      addedCount: list.length,
      members: updatedMembers.map((m) => ({
        id: m.id,
        memberName: m.memberName,
        titleOrGrade: m.titleOrGrade,
        sizeSpec: m.sizeSpec,
        engravingText: m.engravingText,
        maskedPhone: maskPhone(m.phone),
        depositPaid: m.depositPaid,
        createdAt: m.createdAt,
      })),
    },
    { status: 201 }
  );
}

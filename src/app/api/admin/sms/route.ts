import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";

const patchSmsSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["ENVOYE", "ECHEC"]),
  errorMessage: z.string().max(250).optional(),
});

export async function GET() {
  try {
    await requireAdminPermission("SMS_MANAGE");
    const messages = await prisma.smsMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
    });
    return NextResponse.json({ messages });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdminPermission("SMS_MANAGE");
    const body = await request.json();
    const parsed = patchSmsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }

    const updated = await prisma.smsMessage.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        sentAt: parsed.data.status === "ENVOYE" ? new Date() : null,
        errorMessage: parsed.data.errorMessage || null,
      },
    });

    return NextResponse.json({ message: updated });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

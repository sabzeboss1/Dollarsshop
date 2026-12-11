import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const alertSchema = z.object({
  productId: z.string().min(1),
  phone: z.string().trim().min(7, "Numéro de téléphone invalide.").max(40),
  variant: z.string().trim().max(120).optional().or(z.literal("")),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`stock-alert:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de demandes. Veuillez patienter." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = alertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Numéro invalide." },
        { status: 400 }
      );
    }

    const cleanPhone = parsed.data.phone.replace(/[^\d+]/g, "");
    const existing = await prisma.stockAlert.findFirst({
      where: {
        productId: parsed.data.productId,
        phone: cleanPhone,
        notifiedAt: null,
      },
    });

    if (!existing) {
      await prisma.stockAlert.create({
        data: {
          productId: parsed.data.productId,
          phone: cleanPhone,
          variant: parsed.data.variant || null,
        },
      });
    }

    return NextResponse.json(
      {
        message:
          "Alerte enregistrée ! Vous recevrez un SMS avec le lien direct dès le retour en stock.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre alerte SMS." },
      { status: 500 }
    );
  }
}

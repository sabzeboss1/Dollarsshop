import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const contactSchema = z.object({
  subject: z.string().trim().max(60).optional().default("CONTACT"),
  name: z.string().trim().min(2, "Indiquez votre nom.").max(120),
  whatsapp: z.string().trim().min(6, "Indiquez votre numéro WhatsApp.").max(40),
  city: z.string().trim().max(100).optional().or(z.literal("")),
  message: z.string().trim().min(5, "Écrivez un court message.").max(3000),
  photoUrl: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Formulaire invalide." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.contactMessage.create({
      data: {
        subject: d.subject || "CONTACT",
        name: d.name,
        whatsapp: d.whatsapp,
        city: d.city || null,
        message: d.message,
        photoUrl: d.photoUrl || null,
        status: "NOUVEAU",
      },
    });

    revalidatePath("/admin/messages");
    revalidatePath("/admin", "layout");
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre message pour le moment." },
      { status: 500 }
    );
  }
}

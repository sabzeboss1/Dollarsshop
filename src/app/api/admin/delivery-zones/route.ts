import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { deliveryZoneSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = deliveryZoneSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Zone invalide." },
        { status: 400 }
      );
    }

    const zone = await prisma.deliveryZone.create({
      data: parsed.data,
    });

    return NextResponse.json({ zone }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Cette ville existe déjà dans vos zones de livraison." },
      { status: 400 }
    );
  }
}

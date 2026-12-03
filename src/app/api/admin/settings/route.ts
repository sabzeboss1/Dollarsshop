import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { adminSettingsSchema } from "@/lib/validators";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const settings = await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });

  return NextResponse.json({ settings });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = adminSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Paramètres invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const normalized = {
      ...d,
      rccmNumber: d.rccmNumber || null,
      niuNumber: d.niuNumber || null,
      gscVerification: d.gscVerification || null,
      gaMeasurementId: d.gaMeasurementId || null,
      metaPixelId: d.metaPixelId || null,
    };

    const settings = await prisma.storeSetting.upsert({
      where: { id: "default" },
      update: normalized,
      create: {
        id: "default",
        ...normalized,
      },
    });

    await recordAuditLog({
      session,
      action: "UPDATE_SETTINGS",
      targetType: "StoreSetting",
      targetRef: "default",
      details: `Mise à jour des paramètres enseigne (${settings.brandName})`,
    });

    revalidatePath("/", "layout");
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Erreur de sauvegarde des paramètres." }, { status: 500 });
  }
}

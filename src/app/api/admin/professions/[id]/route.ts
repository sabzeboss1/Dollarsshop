import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { adminProfessionSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = adminProfessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const profession = await prisma.profession.update({
      where: { id },
      data: {
        name: d.name,
        slug: slugify(d.slug || d.name),
        badgeLabel: d.badgeLabel,
        description: d.description,
        imageUrl: d.imageUrl,
        sortOrder: d.sortOrder,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
      },
    });

    revalidatePath("/");
    revalidatePath(`/metiers/${profession.slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ profession });
  } catch {
    return NextResponse.json({ error: "Impossible de modifier ce corps de métier." }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { id } = await context.params;
  try {
    await prisma.profession.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Impossible de supprimer ce corps de métier." }, { status: 400 });
  }
}

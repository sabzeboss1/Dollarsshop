import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { adminCategorySchema } from "@/lib/validators";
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
    const parsed = adminCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const category = await prisma.category.update({
      where: { id },
      data: {
        name: d.name,
        slug: slugify(d.slug || d.name),
        description: d.description || null,
        imageUrl: d.imageUrl,
        sortOrder: d.sortOrder,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
      },
    });

    revalidatePath("/");
    revalidatePath("/catalogue");
    revalidatePath(`/categories/${category.slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ category });
  } catch {
    return NextResponse.json(
      { error: "Impossible de modifier cette catégorie (slug déjà pris ?)." },
      { status: 400 }
    );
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
    await prisma.category.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/catalogue");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Impossible de supprimer une catégorie contenant encore des bijoux." },
      { status: 400 }
    );
  }
}

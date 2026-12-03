import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { adminProfessionSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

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
    const profession = await prisma.profession.create({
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
    return NextResponse.json({ profession }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Impossible de créer cette collection métier (slug déjà existant ?)." },
      { status: 400 }
    );
  }
}

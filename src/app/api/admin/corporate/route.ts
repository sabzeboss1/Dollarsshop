import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { adminCorporateCategorySchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = adminCorporateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const item = await prisma.corporateCategory.create({
      data: {
        name: d.name,
        slug: slugify(d.slug || d.name),
        description: d.description,
        minQty: d.minQty,
        imageUrl: d.imageUrl,
        sortOrder: d.sortOrder,
      },
    });

    revalidatePath("/");
    revalidatePath("/corporate");
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Impossible de créer cette gamme corporate." }, { status: 400 });
  }
}

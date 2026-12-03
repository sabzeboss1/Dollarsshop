import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { adminProductSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

function revalidateAll(slug?: string) {
  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/bijoux/${slug}`);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { id } = await context.params;
  try {
    const body = await request.json();

    if (Object.keys(body).length === 1 && typeof body.isPublished === "boolean") {
      const updated = await prisma.product.update({
        where: { id },
        data: { isPublished: body.isPublished },
      });
      revalidateAll(updated.slug);
      return NextResponse.json({ product: updated });
    }

    const parsed = adminProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Champs invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const cleanSlug = slugify(d.slug || d.name);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });
      return tx.product.update({
        where: { id },
        data: {
          name: d.name,
          slug: cleanSlug,
          sku: d.sku,
          badge: d.badge || null,
          material: d.material,
          shortDesc: d.shortDesc,
          description: d.description,
          priceXaf: d.priceXaf,
          stockQty: d.stockQty,
          stockLabel: d.stockLabel,
          isNew: d.isNew,
          isFeatured: d.isFeatured,
          isCustomizable: d.isCustomizable,
          isPublished: d.isPublished,
          metalColors: d.metalColors,
          availableSizes: d.availableSizes,
          materialOptions: d.materialOptions,
          categoryId: d.categoryId,
          professionId: d.professionId || null,
          seoTitle: d.seoTitle || null,
          seoDescription: d.seoDescription || null,
          images: {
            create: d.images.map((img, idx) => ({
              url: img.url,
              alt: img.alt,
              sortOrder: idx,
            })),
          },
        },
        include: { images: true },
      });
    });

    revalidateAll(updated.slug);
    return NextResponse.json({ product: updated });
  } catch (err: unknown) {
    const message =
      err instanceof Error && err.message.includes("Unique constraint")
        ? "Ce slug ou ce code SKU est déjà utilisé."
        : "Impossible de modifier ce bijou.";
    return NextResponse.json({ error: message }, { status: 400 });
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
    const deleted = await prisma.product.delete({ where: { id } });
    revalidateAll(deleted.slug);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Ce bijou est lié à une commande existante : dépubliez-le plutôt que le supprimer." },
      { status: 400 }
    );
  }
}

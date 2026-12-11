import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { adminProductSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";
import { triggerRestockAlertsForProduct } from "@/server/modules/notifications/sms.service";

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
  try {
    await requireAdminPermission("CATALOG_MANAGE");
    const { id } = await context.params;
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

    const previous = await prisma.product.findUnique({
      where: { id },
      select: { stockQty: true },
    });

    const d = parsed.data;
    const cleanSlug = slugify(d.slug || d.name);

    const updated = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productCustomField.deleteMany({ where: { productId: id } });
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
          fabricationType: d.fabricationType,
          productionMinDays: d.productionMinDays,
          productionMaxDays: d.productionMaxDays,
          engravingExtraDays: d.engravingExtraDays,
          videoUrl: d.videoUrl || null,
          videoThumbnailUrl: d.videoThumbnailUrl || null,
          videoDurationSec: d.videoDurationSec || null,
          measurementGuideId: d.measurementGuideId || null,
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
          customFields: {
            create: (d.customFields || []).map((cf, idx) => ({
              label: cf.label,
              fieldType: cf.fieldType,
              required: cf.required,
              maxLength: cf.maxLength || null,
              options: cf.options || [],
              extraFeeXaf: cf.extraFeeXaf || 0,
              extraDays: cf.extraDays || 0,
              helperText: cf.helperText || null,
              sortOrder: idx,
            })),
          },
        },
        include: { images: true, customFields: true },
      });
    });

    let restockNotified = 0;
    if ((previous?.stockQty ?? 0) === 0 && d.stockQty > 0) {
      restockNotified = await triggerRestockAlertsForProduct(id);
    }

    revalidateAll(updated.slug);
    return NextResponse.json({ product: updated, restockNotified });
  } catch (err: unknown) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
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
  try {
    await requireAdminPermission("CATALOG_MANAGE");
    const { id } = await context.params;
    const deleted = await prisma.product.delete({ where: { id } });
    revalidateAll(deleted.slug);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Ce bijou est lié à une commande existante : dépubliez-le plutôt que le supprimer." },
      { status: 400 }
    );
  }
}

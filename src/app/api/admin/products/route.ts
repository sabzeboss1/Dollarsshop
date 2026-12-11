import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { adminProductSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";

function revalidateCatalog(slug?: string) {
  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/bijoux/${slug}`);
}

export async function GET() {
  try {
    await requireAdminPermission("CATALOG_MANAGE");
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        profession: true,
        images: { orderBy: { sortOrder: "asc" } },
        customFields: { orderBy: { sortOrder: "asc" } },
        measurementGuide: true,
      },
    });
    return NextResponse.json({ products });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminPermission("CATALOG_MANAGE");
    const body = await request.json();
    const parsed = adminProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Champs invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const cleanSlug = slugify(d.slug || d.name);

    const product = await prisma.product.create({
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

    revalidateCatalog(product.slug);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const message =
      err instanceof Error && err.message.includes("Unique constraint")
        ? "Ce slug ou ce code SKU existe déjà."
        : "Impossible de créer ce bijou.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

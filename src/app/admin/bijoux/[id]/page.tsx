import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [product, categories, professions, measurementGuides] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        customFields: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.profession.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.measurementGuide.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, durationSec: true },
    }),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          ÉDITION, DÉLAIS &amp; SEO
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Modifier : {product.name}
        </h1>
      </div>

      <ProductForm
        categories={categories}
        professions={professions}
        measurementGuides={measurementGuides}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          badge: product.badge || "",
          material: product.material,
          shortDesc: product.shortDesc,
          description: product.description,
          priceXaf: product.priceXaf,
          stockQty: product.stockQty,
          stockLabel: product.stockLabel,
          isNew: product.isNew,
          isFeatured: product.isFeatured,
          isCustomizable: product.isCustomizable,
          isPublished: product.isPublished,
          fabricationType: product.fabricationType,
          productionMinDays: product.productionMinDays,
          productionMaxDays: product.productionMaxDays,
          engravingExtraDays: product.engravingExtraDays,
          videoUrl: product.videoUrl || "",
          videoThumbnailUrl: product.videoThumbnailUrl || "",
          videoDurationSec: product.videoDurationSec ?? 45,
          measurementGuideId: product.measurementGuideId || "",
          metalColors: product.metalColors,
          availableSizes: product.availableSizes,
          materialOptions: product.materialOptions,
          customFields: product.customFields.map((cf) => ({
            label: cf.label,
            fieldType: cf.fieldType,
            required: cf.required,
            maxLength: cf.maxLength ?? 30,
            options: cf.options,
            extraFeeXaf: cf.extraFeeXaf,
            extraDays: cf.extraDays,
            helperText: cf.helperText || "",
          })),
          categoryId: product.categoryId,
          professionId: product.professionId || "",
          seoTitle: product.seoTitle || "",
          seoDescription: product.seoDescription || "",
          images: product.images.map((i) => ({ url: i.url, alt: i.alt })),
        }}
      />
    </div>
  );
}

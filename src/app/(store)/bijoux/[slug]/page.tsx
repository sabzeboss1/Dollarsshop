import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";
import { ProductCard } from "@/components/store/ProductCard";
import { JsonLd } from "@/components/store/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildProductJsonLd,
  buildVideoObjectJsonLd,
} from "@/lib/seo";
import { PRODUCT_QUICK_FAQ } from "@/lib/faq";
import { getStoreConfig } from "@/lib/settings";
import { resolveProductionDays } from "@/server/modules/delivery/delivery.service";
import { formatXaf, getSiteUrl } from "@/lib/utils";

export const revalidate = 60;
export const dynamicParams = true;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    // Pre-generate top 50 flagship products at build time; remaining 1000+ pages generate on-demand via ISR
    const products = await prisma.product.findMany({
      where: { isPublished: true },
      orderBy: [{ isFeatured: "desc" }, { isNew: "desc" }, { updatedAt: "desc" }],
      take: 50,
      select: { slug: true },
    });
    return products.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });

  if (!product || !product.isPublished) {
    return { title: "Bijou introuvable" };
  }

  const title = product.seoTitle || `${product.name} — ${formatXaf(product.priceXaf)}`;
  const description = product.seoDescription || product.shortDesc;
  const imageUrl = product.images[0]?.url || "/images/demo/product-default.svg";
  const absoluteImg = imageUrl.startsWith("http") ? imageUrl : `${getSiteUrl()}${imageUrl}`;

  return {
    title,
    description,
    alternates: {
      canonical: `/bijoux/${product.slug}`,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/bijoux/${product.slug}`,
      images: [{ url: absoluteImg, alt: product.images[0]?.alt || product.name }],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, storeConfig, zones] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        profession: true,
        measurementGuide: true,
        customFields: { orderBy: { sortOrder: "asc" } },
        images: { orderBy: { sortOrder: "asc" } },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    getStoreConfig(),
    prisma.deliveryZone.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  if (!product || !product.isPublished) notFound();

  // Smart Upsell: fetch complementary B2C products (prioritizing other categories + featured so upsell always displays 4 pieces)
  const upsellRaw = await prisma.product.findMany({
    where: {
      isPublished: true,
      id: { not: product.id },
      ...(product.professionId
        ? { professionId: product.professionId }
        : { professionId: null }),
    },
    orderBy: [{ isFeatured: "desc" }, { isNew: "desc" }, { createdAt: "desc" }],
    take: 8,
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      reviews: { where: { isApproved: true }, select: { rating: true } },
    },
  });

  // Prefer complementary items (different category first for true upsell), then fill up to 4
  const complementary = upsellRaw.filter((p) => p.categoryId !== product.categoryId);
  const sameCategory = upsellRaw.filter((p) => p.categoryId === product.categoryId);
  const related = [...complementary, ...sameCategory].slice(0, 4);

  const prodTiming = resolveProductionDays(
    {
      fabricationType: product.fabricationType,
      productionMinDays: product.productionMinDays,
      productionMaxDays: product.productionMaxDays,
      engravingExtraDays: product.engravingExtraDays,
    },
    storeConfig
  );

  const relatedCards = related.map((p) => {
    const revCount = p.reviews.length;
    const avg =
      revCount > 0 ? p.reviews.reduce((s, r) => s + r.rating, 0) / revCount : null;
    const timing = resolveProductionDays(
      {
        fabricationType: p.fabricationType,
        productionMinDays: p.productionMinDays,
        productionMaxDays: p.productionMaxDays,
      },
      storeConfig
    );
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      badge: p.badge,
      priceXaf: p.priceXaf,
      stockQty: p.stockQty,
      stockLabel: p.stockLabel,
      isCustomizable: p.isCustomizable,
      isProfessionProduct: Boolean(p.professionId),
      defaultMetalColor: p.metalColors[0],
      defaultSizeSpec: p.availableSizes[0],
      defaultMaterialChoice: p.materialOptions[0],
      deliveryBadge: timing.badgeLabel,
      avgRating: avg,
      reviewCount: revCount,
      imageUrl: p.images[0]?.url || "/images/demo/product-default.svg",
      imageAlt: p.images[0]?.alt || p.name,
    };
  });

  return (
    <>
      <JsonLd
        data={buildProductJsonLd({
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          description: product.description,
          material: product.material,
          priceXaf: product.priceXaf,
          stockQty: product.stockQty,
          categoryName: product.category.name,
          isProfessionProduct: Boolean(product.professionId),
          handlingMinDays: prodTiming.min,
          handlingMaxDays: prodTiming.max,
          transitMinDays: zones[0]?.minDays ?? 1,
          transitMaxDays: zones[0]?.maxDays ?? 2,
          shippingFeeXaf: zones[0]?.feeXaf ?? storeConfig.defaultDeliveryFeeXaf,
          images: product.images,
          reviews: product.reviews,
        })}
      />
      <JsonLd data={buildFaqJsonLd(PRODUCT_QUICK_FAQ)} />
      {product.videoUrl && (
        <JsonLd
          data={buildVideoObjectJsonLd({
            name: `Présentation vidéo — ${product.name}`,
            description: product.shortDesc,
            contentUrl: product.videoUrl,
            thumbnailUrl: product.videoThumbnailUrl || product.images[0]?.url,
            durationSec: product.videoDurationSec,
          })}
        />
      )}
      {product.measurementGuide && (
        <JsonLd
          data={buildVideoObjectJsonLd({
            name: product.measurementGuide.title,
            description:
              product.measurementGuide.description || "Guide vidéo de prise de mesure Dollars Bijoux",
            contentUrl: product.measurementGuide.videoUrl,
            thumbnailUrl: product.measurementGuide.thumbnailUrl || product.images[0]?.url,
            durationSec: product.measurementGuide.durationSec,
          })}
        />
      )}
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: product.category.name, path: `/categories/${product.category.slug}` },
          { name: product.name, path: `/bijoux/${product.slug}` },
        ])}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <nav className="text-xs text-gray-500 mb-5 flex flex-wrap items-center gap-2">
          <Link href="/" className="hover:text-black">
            Accueil
          </Link>
          <span>/</span>
          <Link href={`/categories/${product.category.slug}`} className="hover:text-black">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-medium">{product.name}</span>
        </nav>

        <ProductDetailClient
          product={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            sku: product.sku,
            badge: product.badge,
            material: product.material,
            shortDesc: product.shortDesc,
            description: product.description,
            priceXaf: product.priceXaf,
            stockQty: product.stockQty,
            stockLabel: product.stockLabel,
            isCustomizable: product.isCustomizable,
            fabricationType: product.fabricationType,
            productionMinDays: product.productionMinDays,
            productionMaxDays: product.productionMaxDays,
            engravingExtraDays: product.engravingExtraDays,
            videoUrl: product.videoUrl,
            videoDurationSec: product.videoDurationSec,
            measurementGuide: product.measurementGuide
              ? {
                  title: product.measurementGuide.title,
                  description: product.measurementGuide.description,
                  videoUrl: product.measurementGuide.videoUrl,
                  durationSec: product.measurementGuide.durationSec,
                }
              : null,
            customFields: product.customFields,
            metalColors: product.metalColors,
            availableSizes: product.availableSizes,
            materialOptions: product.materialOptions,
            categoryName: product.category.name,
            categorySlug: product.category.slug,
            professionName: product.profession?.name || null,
            professionSlug: product.profession?.slug || null,
            images: product.images,
          }}
          pricingConfig={{
            velvetBoxFeeXaf: storeConfig.velvetBoxFeeXaf,
            giftBoxFeeXaf: storeConfig.giftBoxFeeXaf,
            whatsappNumber: storeConfig.whatsappNumber,
            deliveryDefaults: {
              orderCutoffHour: storeConfig.orderCutoffHour,
              defaultLaserMinDays: storeConfig.defaultLaserMinDays,
              defaultLaserMaxDays: storeConfig.defaultLaserMaxDays,
              defaultPrintMinDays: storeConfig.defaultPrintMinDays,
              defaultPrintMaxDays: storeConfig.defaultPrintMaxDays,
              defaultBespokeMinDays: storeConfig.defaultBespokeMinDays,
              defaultBespokeMaxDays: storeConfig.defaultBespokeMaxDays,
            },
            zones: zones.map((z) => ({
              city: z.city,
              feeXaf: z.feeXaf,
              minDays: z.minDays,
              maxDays: z.maxDays,
            })),
          }}
        />

        <ProductReviewsSection
          productId={product.id}
          productName={product.name}
          reviews={product.reviews.map((r) => ({
            id: r.id,
            authorName: r.authorName,
            authorCity: r.authorCity,
            rating: r.rating,
            comment: r.comment,
            photos: r.photos,
            adminReply: r.adminReply,
            isVerified: r.isVerified,
            createdAt: r.createdAt.toISOString(),
          }))}
        />

        {relatedCards.length > 0 && (
          <section className="mt-12 pt-10 border-t border-gray-200">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b58b38]">
                  COMPLÉTEZ VOTRE STYLE
                </p>
                <h2 className="font-serif-title text-xl sm:text-2xl font-bold text-gray-900 mt-0.5">
                  Nos clients associent aussi
                </h2>
              </div>
              <Link
                href="/catalogue"
                className="text-xs font-semibold text-gray-700 hover:text-black transition"
              >
                Voir tout le catalogue →
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
              {relatedCards.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

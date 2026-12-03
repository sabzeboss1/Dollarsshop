import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";
import { ProductCard } from "@/components/store/ProductCard";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo";
import { getStoreConfig } from "@/lib/settings";
import { formatXaf, getSiteUrl } from "@/lib/utils";

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const products = await prisma.product.findMany({
      where: { isPublished: true },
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
  const [product, storeConfig] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        profession: true,
        images: { orderBy: { sortOrder: "asc" } },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    getStoreConfig(),
  ]);

  if (!product || !product.isPublished) notFound();

  const related = await prisma.product.findMany({
    where: {
      isPublished: true,
      id: { not: product.id },
      ...(product.professionId
        ? { professionId: product.professionId }
        : { professionId: null, categoryId: product.categoryId }),
    },
    take: 4,
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });

  const relatedCards = related.map((p) => ({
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
    imageUrl: p.images[0]?.url || "/images/demo/product-default.svg",
    imageAlt: p.images[0]?.alt || p.name,
  }));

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
          images: product.images,
          reviews: product.reviews,
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: product.category.name, path: `/categories/${product.category.slug}` },
          { name: product.name, path: `/bijoux/${product.slug}` },
        ])}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <nav className="text-xs text-gray-500 mb-6 flex flex-wrap items-center gap-2">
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
            createdAt: r.createdAt.toISOString(),
          }))}
        />

        {relatedCards.length > 0 && (
          <section className="mt-16 pt-12 border-t border-gray-200">
            <h2 className="font-serif-title text-2xl font-bold text-gray-900 mb-6">
              Créations similaires
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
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

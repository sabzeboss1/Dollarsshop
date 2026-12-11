import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/store/ProductCard";
import { Pagination } from "@/components/store/Pagination";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getStoreConfig } from "@/lib/settings";
import { resolveProductionDays } from "@/server/modules/delivery/delivery.service";

export const revalidate = 60;

const PAGE_SIZE = 24;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateStaticParams() {
  try {
    const categories = await prisma.category.findMany({ select: { slug: true } });
    return categories.map((c) => ({ slug: c.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return { title: "Catégorie introuvable" };

  return {
    title: category.seoTitle || `${category.name} en Acier 316L & Or`,
    description:
      category.seoDescription ||
      category.description ||
      `Découvrez notre collection ${category.name} chez Dollars Bijoux. Livraison rapide et paiement Mobile Money ou à la livraison.`,
    alternates: {
      canonical: `/categories/${category.slug}`,
    },
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const currentPage = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const whereClause = {
    categoryId: category.id,
    isPublished: true,
    professionId: null,
  };

  const [totalCount, products, otherCategories, storeConfig] = await Promise.all([
    prisma.product.count({ where: whereClause }),
    prisma.product.findMany({
      where: whereClause,
      orderBy: [{ isNew: "desc" }, { createdAt: "desc" }],
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        reviews: { where: { isApproved: true }, select: { rating: true } },
      },
    }),
    prisma.category.findMany({
      where: { slug: { not: slug } },
      orderBy: { sortOrder: "asc" },
    }),
    getStoreConfig(),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const productCards = products.map((p) => {
    const revCount = p.reviews.length;
    const avg = revCount > 0 ? p.reviews.reduce((s, r) => s + r.rating, 0) / revCount : null;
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
      isProfessionProduct: false,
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
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Catalogue", path: "/catalogue" },
          { name: category.name, path: `/categories/${category.slug}` },
        ])}
      />

      <section className="bg-[#faf8f5] border-b border-[#f0eee9] py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-gray-500 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-black">
              Accueil
            </Link>
            <span>/</span>
            <Link href="/catalogue" className="hover:text-black">
              Catalogue
            </Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">{category.name}</span>
          </nav>

          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
            CATÉGORIE PARTICULIERS &amp; CADEAUX ({totalCount})
          </p>
          <h1 className="font-serif-title text-2xl sm:text-4xl font-bold text-gray-900">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-xs sm:text-sm text-gray-600 mt-2 max-w-2xl leading-relaxed">
              {category.description}
            </p>
          )}
        </div>
      </section>

      <section className="py-10 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {productCards.length === 0 ? (
          <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-10 text-center">
            <p className="font-serif-title text-lg font-bold text-gray-900">
              Nouvelles créations bientôt disponibles dans cette catégorie
            </p>
            <p className="text-xs text-gray-600 mt-2">
              Consultez les autres collections disponibles en stock.
            </p>
            <Link
              href="/catalogue"
              className="inline-block mt-5 bg-black text-white text-xs font-medium px-5 py-2.5 rounded-lg"
            >
              Parcourir tout le catalogue
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
              {productCards.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              basePath={`/categories/${category.slug}`}
            />
          </>
        )}

        {/* Internal linking for SEO */}
        <div className="mt-14 pt-8 border-t border-gray-200">
          <h2 className="font-serif-title text-xl font-bold text-gray-900 mb-4">
            Autres catégories
          </h2>
          <div className="flex flex-wrap gap-2">
            {otherCategories.map((c) => (
              <Link
                key={c.id}
                href={`/categories/${c.slug}`}
                className="text-xs font-medium text-gray-700 bg-white border border-gray-200 hover:border-black hover:text-black px-3.5 py-2 rounded-lg transition"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

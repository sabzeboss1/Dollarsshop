import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CatalogueInteractive } from "@/components/store/CatalogueInteractive";
import { Pagination } from "@/components/store/Pagination";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getStoreConfig } from "@/lib/settings";
import { resolveProductionDays } from "@/server/modules/delivery/delivery.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue Bijoux en Acier 316L & Or 18K",
  description:
    "Parcourez l'ensemble du catalogue Dollars Bijoux : bagues, gourmettes, chaînes, alliances, boucles d'oreilles et montres. Commande directe et paiement Mobile Money ou livraison.",
  alternates: {
    canonical: "/catalogue",
  },
};

const PAGE_SIZE = 24;

interface CataloguePageProps {
  searchParams: Promise<{
    q?: string;
    categorie?: string;
    tri?: string;
    page?: string;
  }>;
}

export default async function CataloguePage({ searchParams }: CataloguePageProps) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const categorySlug = params.categorie || "";
  const sort = params.tri || "recent";
  const currentPage = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);

  const tokens = q.split(/\s+/).filter(Boolean).slice(0, 5);
  const whereClause: Prisma.ProductWhereInput = {
    isPublished: true,
    professionId: null,
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(tokens.length > 0
      ? {
          AND: tokens.map((token) => ({
            OR: [
              { name: { contains: token, mode: "insensitive" } },
              { sku: { contains: token, mode: "insensitive" } },
              { material: { contains: token, mode: "insensitive" } },
              { shortDesc: { contains: token, mode: "insensitive" } },
              { category: { name: { contains: token, mode: "insensitive" } } },
            ],
          })),
        }
      : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    sort === "price_asc"
      ? [{ priceXaf: "asc" }]
      : sort === "price_desc"
      ? [{ priceXaf: "desc" }]
      : [{ isNew: "desc" }, { createdAt: "desc" }];

  const [categories, totalCount, products, storeConfig] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.product.count({ where: whereClause }),
    prisma.product.findMany({
      where: whereClause,
      orderBy,
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        reviews: { where: { isApproved: true }, select: { rating: true } },
      },
    }),
    getStoreConfig(),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const catalogItems = products.map((p) => {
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
      sku: p.sku,
      badge: p.badge,
      material: p.material,
      shortDesc: p.shortDesc,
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
      isNew: p.isNew,
      categorySlug: p.category.slug,
      categoryName: p.category.name,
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
        ])}
      />

      <section className="bg-[#faf8f5] border-b border-[#f0eee9] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-gray-500 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-black">
              Accueil
            </Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Catalogue</span>
          </nav>
          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1.5">
            BOUTIQUE PARTICULIERS &amp; CADEAUX • XAF (FCFA)
          </p>
          <h1 className="font-serif-title text-2xl sm:text-4xl font-bold text-gray-900">
            Nos créations joaillerie
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1.5 max-w-2xl">
            Acier inoxydable 316L, placage or 18K et gravure en atelier. Commandez en ligne avec règlement Mobile Money ou à la livraison.
          </p>
        </div>
      </section>

      <section className="py-8 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CatalogueInteractive
          products={catalogItems}
          totalCount={totalCount}
          categories={categories}
          initialQuery={q}
          initialCategory={categorySlug}
          initialSort={sort}
        />

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          basePath="/catalogue"
          searchParams={{ q: q || undefined, categorie: categorySlug || undefined, tri: sort !== "recent" ? sort : undefined }}
        />
      </section>
    </>
  );
}

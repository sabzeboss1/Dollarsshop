import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CatalogueInteractive } from "@/components/store/CatalogueInteractive";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Catalogue Bijoux en Acier 316L & Or 18K",
  description:
    "Parcourez l'ensemble du catalogue Dollars Bijoux : bagues, gourmettes, chaînes, alliances, boucles d'oreilles et montres. Commande directe et paiement à la livraison.",
  alternates: {
    canonical: "/catalogue",
  },
};

interface CataloguePageProps {
  searchParams: Promise<{
    q?: string;
    categorie?: string;
    tri?: string;
  }>;
}

export default async function CataloguePage({ searchParams }: CataloguePageProps) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const categorySlug = params.categorie || "";
  const sort = params.tri || "recent";

  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.product.findMany({
      where: { isPublished: true, professionId: null },
      orderBy: [{ isNew: "desc" }, { createdAt: "desc" }],
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    }),
  ]);

  const catalogItems = products.map((p) => ({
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
    isNew: p.isNew,
    categorySlug: p.category.slug,
    categoryName: p.category.name,
    imageUrl: p.images[0]?.url || "/images/demo/product-default.svg",
    imageAlt: p.images[0]?.alt || p.name,
  }));

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Catalogue", path: "/catalogue" },
        ])}
      />

      <section className="bg-[#faf8f5] border-b border-[#f0eee9] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-gray-500 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-black">
              Accueil
            </Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Catalogue</span>
          </nav>
          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
            BOUTIQUE PARTICULIERS &amp; CADEAUX • XAF (FCFA)
          </p>
          <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
            Nos créations joaillerie
          </h1>
          <p className="text-sm text-gray-600 mt-2 max-w-2xl">
            Acier inoxydable 316L, placage or 18K et gravure en atelier. Commandez en ligne avec règlement à la livraison.
          </p>
        </div>
      </section>

      <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <CatalogueInteractive
          products={catalogItems}
          categories={categories}
          initialQuery={q}
          initialCategory={categorySlug}
          initialSort={sort}
        />
      </section>
    </>
  );
}

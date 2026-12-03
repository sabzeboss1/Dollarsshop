import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/store/ProductCard";
import { ProfessionOrderConfigurator } from "@/components/store/ProfessionOrderConfigurator";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getStoreConfig } from "@/lib/settings";

export const revalidate = 60;

interface ProfessionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const professions = await prisma.profession.findMany({ select: { slug: true } });
    return professions.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: ProfessionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const profession = await prisma.profession.findUnique({ where: { slug } });
  if (!profession) return { title: "Collection métier introuvable" };

  return {
    title: profession.seoTitle || `Bijoux ${profession.name} | Distinctions & Gravures`,
    description: profession.seoDescription || profession.description,
    alternates: {
      canonical: `/metiers/${profession.slug}`,
    },
  };
}

export default async function ProfessionPage({ params }: ProfessionPageProps) {
  const { slug } = await params;
  const profession = await prisma.profession.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isPublished: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
      },
    },
  });

  if (!profession) notFound();

  const [otherProfessions, storeConfig] = await Promise.all([
    prisma.profession.findMany({
      where: { slug: { not: slug } },
      orderBy: { sortOrder: "asc" },
    }),
    getStoreConfig(),
  ]);

  const productCards = profession.products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    badge: p.badge,
    priceXaf: p.priceXaf,
    stockQty: p.stockQty,
    stockLabel: p.stockLabel,
    isCustomizable: p.isCustomizable,
    isProfessionProduct: true,
    imageUrl: p.images[0]?.url || "/images/demo/product-default.svg",
    imageAlt: p.images[0]?.alt || p.name,
  }));

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Corps de métier", path: "/#metiers" },
          { name: profession.name, path: `/metiers/${profession.slug}` },
        ])}
      />

      <section className="bg-[#faf8f5] border-b border-[#f0eee9] py-10 sm:py-12 relative overflow-hidden">
        <Image
          src="/images/corpsdemetier.png"
          alt={profession.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center pointer-events-none"
        />
        <div className="absolute inset-0 bg-[#faf8f5]/65 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <nav className="text-xs text-gray-500 mb-3 flex items-center gap-2">
            <Link href="/" className="hover:text-black">
              Accueil
            </Link>
            <span>/</span>
            <Link href="/#metiers" className="hover:text-black">
              Corps de métier
            </Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">{profession.name}</span>
          </nav>

          <span className="inline-block bg-[#fcf6e8] text-[#a47b2c] border border-[#e8d6ad] text-[10px] tracking-wider uppercase font-semibold px-2.5 py-0.5 rounded mb-3">
            {profession.badgeLabel}
          </span>
          <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
            {profession.name}
          </h1>
          <p className="text-sm text-gray-600 mt-2 max-w-2xl leading-relaxed">
            {profession.description}
          </p>
        </div>
      </section>

      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {productCards.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
            {productCards.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-10 text-center">
            <p className="font-serif-title text-lg font-bold text-gray-900">
              Fabrication sur commande en atelier pour cette corporation
            </p>
            <p className="text-xs text-gray-600 mt-2">
              Demandez un échantillon ou un devis personnalisé pour votre promotion ou ordre.
            </p>
          </div>
        )}

        {/* Dedicated 4-step Bespoke Order Configurator directly on Profession page */}
        <div className="mt-14">
          <ProfessionOrderConfigurator
            professionSlug={profession.slug}
            professionName={profession.name}
            productName={`Création sur mesure — ${profession.name}`}
            basePriceXaf={profession.products[0]?.priceXaf || 0}
            whatsappNumber={storeConfig.whatsappNumber}
          />
        </div>

        {/* Other professions */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <h2 className="font-serif-title text-xl font-bold text-gray-900 mb-4">
            Autres corps de métier
          </h2>
          <div className="flex flex-wrap gap-2">
            {otherProfessions.map((p) => (
              <Link
                key={p.id}
                href={`/metiers/${p.slug}`}
                className="text-xs font-medium text-gray-700 bg-white border border-gray-200 hover:border-black hover:text-black px-3.5 py-2 rounded-lg transition"
              >
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

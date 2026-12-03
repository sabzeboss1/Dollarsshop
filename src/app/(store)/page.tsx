import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { LayoutGrid, Building2, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { NewArrivalsSection } from "@/components/store/NewArrivalsSection";
import { CategoryCard } from "@/components/store/CategoryCard";
import { ProfessionCard } from "@/components/store/ProfessionCard";
import { TrustBanner } from "@/components/store/TrustBanner";
import { JsonLd } from "@/components/store/JsonLd";
import { buildOrganizationJsonLd, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { getStoreConfig } from "@/lib/settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: `${SITE_NAME} | Haute Joaillerie, Acier 316L & Orfèvrerie Corporate`,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const [newProducts, categories, professions, corporateCategories, storeConfig] = await Promise.all([
    prisma.product.findMany({
      where: { isPublished: true, professionId: null },
      orderBy: [{ isNew: "desc" }, { createdAt: "desc" }],
      take: 8,
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    }),
    prisma.profession.findMany({
      orderBy: { sortOrder: "asc" },
    }),
    prisma.corporateCategory.findMany({
      orderBy: { sortOrder: "asc" },
    }),
    getStoreConfig(),
  ]);

  const productCards = newProducts.map((p) => ({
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
    imageUrl: p.images[0]?.url || "/images/demo/product-default.svg",
    imageAlt: p.images[0]?.alt || p.name,
  }));

  return (
    <>
      <JsonLd data={buildOrganizationJsonLd()} />

      {/* BEGIN: HeroSection */}
      <section
        className="bg-[#faf8f5] py-6 sm:py-12 lg:py-16 border-b border-[#f0eee9]"
        data-purpose="hero-banner"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-8">
            <div className="max-w-2xl">
              <p className="text-[10px] sm:text-[11px] tracking-[0.18em] sm:tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1.5 sm:mb-3">
                HAUTE JOAILLERIE &amp; MANUFACTURE
              </p>
              <h1 className="font-serif-title text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 leading-tight">
                Dollars Bijoux - DB industrie
              </h1>
              <p className="mt-2 sm:mt-4 text-xs sm:text-base text-gray-600 font-normal leading-relaxed">
                Joaillerie contemporaine en acier 316L, orfèvrerie personnalisée et production
                industrielle de haute précision pour particuliers et professionnels.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center gap-2 sm:gap-3 shrink-0">
              <Link
                href="/catalogue"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 bg-black hover:bg-neutral-800 text-white px-3 py-2.5 sm:px-5 sm:py-3 rounded-lg text-[11px] sm:text-sm font-medium transition shadow-sm"
              >
                <LayoutGrid className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-300 shrink-0" strokeWidth={1.75} />
                <span className="truncate">Catalogue</span>
                <span className="hidden sm:inline -ml-1.5">complet</span>
              </Link>
              <Link
                href="/corporate"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 bg-white border border-gray-300 hover:border-black text-gray-800 hover:text-black px-3 py-2.5 sm:px-5 sm:py-3 rounded-lg text-[11px] sm:text-sm font-medium transition"
              >
                <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600 shrink-0" strokeWidth={1.75} />
                <span className="truncate">Espace Corporate</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BEGIN: NewArrivalsSection */}
      <NewArrivalsSection products={productCards} />

      {/* BEGIN: CategoriesSection */}
      <section
        className="py-8 sm:py-16 bg-[#faf8f5] border-t border-b border-gray-200"
        data-purpose="categories-grid"
        id="catalogue"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="mb-5 sm:mb-8">
            <p className="text-[10px] sm:text-[11px] tracking-[0.18em] sm:tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1">
              CATALOGUE PARTICULIERS &amp; CADEAUX
            </p>
            <h2 className="font-serif-title text-xl sm:text-3xl font-bold text-gray-900">
              Nos catégories
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">Choisissez votre catégorie</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </div>
      </section>

      {/* BEGIN: ProfessionJewelrySection */}
      <section
        className="py-8 sm:py-16 bg-white border-b border-gray-200 relative overflow-hidden"
        data-purpose="profession-collections"
        id="metiers"
      >
        <Image
          src="/images/corpsdemetier.png"
          alt="Atelier de joaillerie et gravure héraldique"
          fill
          sizes="100vw"
          className="object-cover object-center pointer-events-none"
        />
        <div className="absolute inset-0 bg-white/60 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
          <div className="mb-5 sm:mb-10 max-w-2xl">
            <p className="text-[10px] sm:text-[11px] tracking-[0.18em] sm:tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1 sm:mb-2">
              DISTINCTIONS &amp; VOCATIONS
            </p>
            <h2 className="font-serif-title text-xl sm:text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight">
              Bijoux par corps de métier
            </h2>
            <p className="text-xs sm:text-sm text-gray-700 mt-1.5 sm:mt-2 leading-relaxed">
              Chevalières, pendentifs emblématiques et boutons de manchette gravés aux symboles de
              votre profession ou corporation.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
            {professions.map((prof) => (
              <ProfessionCard key={prof.id} profession={prof} />
            ))}
          </div>
        </div>
      </section>

      {/* BEGIN: CorporateSection */}
      <section
        className="text-white py-9 sm:py-16 bg-[#1d1d1f] relative overflow-hidden"
        data-purpose="corporate-b2b"
        id="corporate"
      >
        <Image
          src="/images/coporate.png"
          alt="Orfèvrerie corporate DB Industrie"
          fill
          sizes="100vw"
          className="object-cover object-center pointer-events-none"
        />
        <div className="absolute inset-0 bg-[#141414]/60 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-6 pb-6 sm:pb-10 border-b border-neutral-800">
            <div className="max-w-3xl">
              <p className="text-[10px] tracking-[0.2em] sm:tracking-[0.25em] font-semibold text-[#c59a3f] uppercase mb-1.5 sm:mb-2">
                DB INDUSTRIE • ENTREPRISES &amp; INSTITUTIONS
              </p>
              <h2 className="font-serif-title text-xl sm:text-3xl lg:text-4xl font-bold mb-1.5 sm:mb-2 text-white">
                Espace Corporate
              </h2>
              <p className="text-xs sm:text-sm font-normal leading-relaxed text-neutral-200">
                Manufacture spécialisée dans les pièces d&apos;orfèvrerie d&apos;entreprise, insignes
                honorifiques et cadeaux protocolaires. Prototypage sur échantillon et gravure
                micrométrique sur acier inaltérable.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-3 shrink-0">
              <Link
                href="/corporate?type=ECHANTILLON"
                className="inline-flex items-center justify-center gap-1.5 border border-neutral-500 hover:border-[#d7aa52] text-neutral-100 hover:text-[#d7aa52] text-[11px] sm:text-sm font-medium px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg transition text-center"
              >
                <span>Échantillon</span>
              </Link>
              <Link
                href="/corporate?type=DEVIS_ET_ECHANTILLON"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 bg-[#d7aa52] hover:bg-[#c59a3f] text-black text-[11px] sm:text-sm font-semibold px-3 py-2.5 sm:px-5 sm:py-3 rounded-lg shadow-sm transition text-center"
              >
                <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black shrink-0" strokeWidth={1.75} />
                <span>Demander un devis</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4 mt-5 sm:mt-8">
            {corporateCategories.map((corp, index) => (
              <Link
                key={corp.id}
                href={`/corporate?gamme=${encodeURIComponent(corp.name)}`}
                className={`bg-neutral-900/90 rounded-xl p-2 sm:p-3 border border-neutral-800 hover:border-[#c59a3f]/60 transition flex flex-col group ${
                  index === corporateCategories.length - 1 ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <div className="bg-white rounded-lg aspect-[4/3] sm:aspect-square flex items-center justify-center p-2 mb-2 sm:mb-3 overflow-hidden">
                  <Image
                    src={corp.imageUrl}
                    alt={corp.name}
                    width={240}
                    height={240}
                    className="object-contain w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="text-[11px] sm:text-xs font-medium text-neutral-200 text-center tracking-wide">
                  {corp.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BEGIN: TrustBannerSection */}
      <TrustBanner deliveryNote={storeConfig.deliveryNote} />
    </>
  );
}

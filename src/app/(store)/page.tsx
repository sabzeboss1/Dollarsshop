import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { LayoutGrid, Building2, FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { NewArrivalsSection } from "@/components/store/NewArrivalsSection";
import { CategoryCard } from "@/components/store/CategoryCard";
import { ProfessionCard } from "@/components/store/ProfessionCard";
import { TrustBanner } from "@/components/store/TrustBanner";
import { EditorialHighlightsCarousel } from "@/components/store/EditorialHighlightsCarousel";
import { JsonLd } from "@/components/store/JsonLd";
import { buildOrganizationJsonLd, SITE_DESCRIPTION } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Dollars Bijoux : bijoux personnalisés au Cameroun",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

export default async function HomePage() {
  const [newProducts, categories, professions, corporateCategories] = await Promise.all([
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
  ]);

  const productCards = newProducts.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    badge: p.badge,
    shortDesc: p.shortDesc,
    priceXaf: p.priceXaf,
    stockQty: p.stockQty,
    stockLabel:
      p.fabricationType === "PRET_A_EXPEDIER" ? "En stock" : "Fabriqué à la commande",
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
                Bijoux personnalisés, fabriqués au Cameroun
              </p>
              <h1 className="font-serif-title text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 leading-tight">
                Votre nom, votre histoire, votre bijou
              </h1>
              <p className="mt-2 sm:mt-4 text-xs sm:text-base text-gray-600 font-normal leading-relaxed">
                Chaînes prénom, gourmettes, bagues et médaillons façonnés au Cameroun, pour vous ou
                pour offrir. Et pour votre entreprise, des pin&rsquo;s, porte-clés et cadeaux à
                votre logo.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center gap-2 sm:gap-3 shrink-0">
              <Link
                href="/catalogue"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 bg-black hover:bg-neutral-800 text-white px-3 py-2.5 sm:px-5 sm:py-3 rounded-lg text-[11px] sm:text-sm font-medium transition shadow-sm"
              >
                <LayoutGrid className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-300 shrink-0" strokeWidth={1.75} />
                <span className="truncate">Voir le catalogue</span>
              </Link>
              <Link
                href="/corporate"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 bg-white border border-gray-300 hover:border-black text-gray-800 hover:text-black px-3 py-2.5 sm:px-5 sm:py-3 rounded-lg text-[11px] sm:text-sm font-medium transition"
              >
                <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-600 shrink-0" strokeWidth={1.75} />
                <span className="truncate">Espace Entreprises</span>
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
              Pour vous, pour offrir
            </p>
            <h2 className="font-serif-title text-xl sm:text-3xl font-bold text-gray-900">
              Nos catégories
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">Quel bijou cherchez-vous ?</p>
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
              Fiers de notre métier
            </p>
            <h2 className="font-serif-title text-xl sm:text-3xl lg:text-4xl font-bold text-gray-900 tracking-tight">
              Bijoux par corps de métier
            </h2>
            <p className="text-xs sm:text-sm text-gray-700 mt-1.5 sm:mt-2 leading-relaxed">
              Chevalières, pendentifs et boutons de manchette au symbole de votre profession. Pour
              vous, pour un collègue ou pour toute une promotion.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
            {professions.map((prof) => (
              <ProfessionCard key={prof.id} profession={prof} />
            ))}
          </div>

          {/* Custom profession suggestion bar */}
          <div className="mt-6 sm:mt-8 bg-white/95 border border-gray-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              <strong className="text-gray-900">Votre métier n&rsquo;est pas là ?</strong>{" "}
              Enseignants, coiffeurs, cuisiniers, chauffeurs : envoyez-nous votre idée, nous la
              dessinons.
            </p>
            <Link
              href="/contact?objet=proposer-mon-metier"
              className="inline-flex items-center justify-center bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition shrink-0"
            >
              Proposer mon métier
            </Link>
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
                Dollars Bijoux pour les entreprises et institutions
              </p>
              <h2 className="font-serif-title text-xl sm:text-3xl lg:text-4xl font-bold mb-1.5 sm:mb-2 text-white">
                Votre logo, fabriqué ici
              </h2>
              <p className="text-xs sm:text-sm font-normal leading-relaxed text-neutral-200">
                Pin&rsquo;s, porte-clés, médailles et cadeaux d&rsquo;entreprise produits au
                Cameroun, sans attendre une importation.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-3 shrink-0">
              <Link
                href="/corporate?type=ECHANTILLON"
                className="inline-flex items-center justify-center gap-1.5 border border-neutral-500 hover:border-[#d7aa52] text-neutral-100 hover:text-[#d7aa52] text-[11px] sm:text-sm font-medium px-3 py-2.5 sm:px-4 sm:py-3 rounded-lg transition text-center"
              >
                <span>Demander un échantillon</span>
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
                href={`/corporate/${corp.slug}`}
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
                <p className="text-[10px] text-[#d7aa52] text-center mt-0.5 font-medium">
                  Voir les réalisations →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BEGIN: OccasionsOffresHistoireSection */}
      <section className="py-10 sm:py-16 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {/* 3 Occasions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-5">
            <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <p className="text-[10px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1.5">
                  Mariage
                </p>
                <h3 className="font-serif-title text-lg sm:text-xl font-bold text-[#1d1d1f]">
                  Votre mariage, jusque dans les détails
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                  Alliances, porte-clés pour les invités, accessoires à vos prénoms et à votre
                  date.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-200/70">
                <Link
                  href="/categories/alliances-de-mariage"
                  className="inline-flex items-center text-xs font-semibold text-gray-900 hover:text-[#b58b38] transition"
                >
                  Préparer mon mariage →
                </Link>
              </div>
            </div>

            <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <p className="text-[10px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1.5">
                  Naissance et baptême
                </p>
                <h3 className="font-serif-title text-lg sm:text-xl font-bold text-[#1d1d1f]">
                  Son premier bijou
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                  Une gourmette ou un médaillon à son prénom, à garder toute une vie.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-200/70">
                <Link
                  href="/categories/gourmettes"
                  className="inline-flex items-center text-xs font-semibold text-gray-900 hover:text-[#b58b38] transition"
                >
                  Voir les idées →
                </Link>
              </div>
            </div>

            <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 flex flex-col justify-between">
              <div>
                <p className="text-[10px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1.5">
                  Anniversaire
                </p>
                <h3 className="font-serif-title text-lg sm:text-xl font-bold text-[#1d1d1f]">
                  Un cadeau qui porte son nom
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed">
                  Choisissez le bijou, donnez-nous le prénom, nous nous occupons du reste.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-200/70">
                <Link
                  href="/catalogue"
                  className="inline-flex items-center text-xs font-semibold text-gray-900 hover:text-[#b58b38] transition"
                >
                  Trouver un cadeau →
                </Link>
              </div>
            </div>
          </div>

          {/* 4 Highlights in Auto-Scrolling Carousel */}
          <EditorialHighlightsCarousel />
        </div>
      </section>

      {/* BEGIN: TrustBannerSection */}
      <TrustBanner />
    </>
  );
}

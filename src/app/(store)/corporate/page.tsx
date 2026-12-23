import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Layers, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CorporateFormClient } from "@/components/store/CorporateFormClient";
import { CorporateSamplesShowcase } from "@/components/store/CorporateSamplesShowcase";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getStoreConfig } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Entreprises — Vos cadeaux d'entreprise, à votre logo | Dollars Bijoux",
  description:
    "Pin's, porte-clés, médailles et coffrets en acier inoxydable fabriqués par DB INDUSTRY au Cameroun. Demandez un échantillon ou un devis.",
  alternates: {
    canonical: "/corporate",
  },
};

interface CorporatePageProps {
  searchParams: Promise<{
    type?: string;
    gamme?: string;
    metier?: string;
  }>;
}

export default async function CorporatePage({ searchParams }: CorporatePageProps) {
  const params = await searchParams;
  const [corporateCategories, corporateSamples, storeConfig] = await Promise.all([
    prisma.corporateCategory.findMany({
      orderBy: { sortOrder: "asc" },
    }),
    prisma.corporateSample.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    getStoreConfig(),
  ]);

  const validType =
    params.type === "ECHANTILLON" ||
    params.type === "DEVIS" ||
    params.type === "DEVIS_ET_ECHANTILLON"
      ? params.type
      : "DEVIS_ET_ECHANTILLON";

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Entreprises", path: "/corporate" },
        ])}
      />

      {/* Hero Dark Charcoal matching code.html Corporate Section */}
      <section className="bg-[#1d1d1f] text-white py-14 sm:py-16 border-b border-neutral-800 relative overflow-hidden">
        <Image
          src="/images/coporate.png"
          alt="Cadeaux d'entreprise fabriqués par DB INDUSTRY"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center pointer-events-none"
        />
        <div className="absolute inset-0 bg-[#141414]/60 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <nav className="text-xs text-neutral-400 mb-4 flex items-center gap-2">
            <Link href="/" className="hover:text-white">
              Accueil
            </Link>
            <span>/</span>
            <span className="text-neutral-200">Entreprises</span>
          </nav>

          <p className="text-[11px] tracking-[0.25em] font-semibold text-[#c59a3f] uppercase mb-2">
            Entreprises, institutions et promotions
          </p>
          <h1 className="font-serif-title text-3xl sm:text-4xl lg:text-5xl font-bold text-white max-w-3xl leading-tight">
            Vos cadeaux d&rsquo;entreprise, à votre logo
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 mt-4 max-w-2xl leading-relaxed">
            Pin&rsquo;s, porte-clés, médailles et coffrets en acier inoxydable. Vous tenez un
            échantillon en main avant de lancer la série. Fabriqué par DB INDUSTRY, l&rsquo;unité
            de production de Dollars Bijoux.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
              <Layers className="w-5 h-5 text-[#c59a3f] mb-3" strokeWidth={1.5} />
              <h2 className="text-sm font-semibold text-white">Vous validez un échantillon.</h2>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Vous jugez la matière, la taille et le rendu de votre logo.
              </p>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
              <Sparkles className="w-5 h-5 text-[#c59a3f] mb-3" strokeWidth={1.5} />
              <h2 className="text-sm font-semibold text-white">Nous personnalisons.</h2>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Découpe et gravure au laser, avec le nom de chaque personne si vous le souhaitez.
              </p>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
              <ShieldCheck className="w-5 h-5 text-[#c59a3f] mb-3" strokeWidth={1.5} />
              <h2 className="text-sm font-semibold text-white">Nous produisons et livrons.</h2>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Votre série est produite par DB INDUSTRY, à Douala. Chaque pièce est contrôlée
                avant de partir.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Paid Samples & Portfolio Showcase */}
      <CorporateSamplesShowcase samples={corporateSamples} />

      {/* 5 Corporate Gammes */}
      <section className="py-12 bg-[#faf8f5] border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1">
              ENTREPRISES &amp; INSTITUTIONS
            </p>
            <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
              Que voulez-vous faire fabriquer ?
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
            {corporateCategories.map((corp) => (
              <Link
                key={corp.id}
                href={`/corporate/${corp.slug}`}
                className="group bg-white border border-gray-200 hover:border-black rounded-xl p-4 flex flex-col transition shadow-xs"
              >
                <div className="bg-gray-50 rounded-lg aspect-square p-2 mb-3 overflow-hidden">
                  <Image
                    src={corp.imageUrl}
                    alt={corp.name}
                    width={240}
                    height={240}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h3 className="text-sm font-bold text-gray-900 group-hover:text-[#b58b38] transition-colors">
                  {corp.name}
                </h3>
                <p className="text-xs text-gray-600 mt-1 flex-grow leading-relaxed">
                  {corp.description}
                </p>
                <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#b58b38]">
                    dès {corp.minQty} pièces
                  </span>
                  <span className="text-[11px] font-semibold text-gray-900">Exemples →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Unified Sample & Quote Form */}
      <section className="py-12 sm:py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8" id="devis">
        <CorporateFormClient
          corporateCategories={corporateCategories.map((c) => c.name)}
          initialType={validType}
          initialCategory={params.gamme || ""}
          initialProfession={params.metier || ""}
          whatsappNumber={storeConfig.whatsappNumber}
        />
      </section>
    </>
  );
}

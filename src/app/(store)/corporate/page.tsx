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

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Espace Corporate DB Industrie | Échantillons, Devis & Orfèvrerie B2B",
  description:
    "Manufacture corporate DB Industrie : pin's, insignes, boutons de manchette, porte-clés gravés, médailles et coffrets protocolaires. Demandez un échantillon physique ou un devis.",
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
          { name: "Espace Corporate", path: "/corporate" },
        ])}
      />

      {/* Hero Dark Charcoal matching code.html Corporate Section */}
      <section className="bg-[#1d1d1f] text-white py-14 sm:py-16 border-b border-neutral-800 relative overflow-hidden">
        <Image
          src="/images/coporate.png"
          alt="Manufacture corporate DB Industrie"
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
            <span className="text-neutral-200">Espace Corporate</span>
          </nav>

          <p className="text-[11px] tracking-[0.25em] font-semibold text-[#c59a3f] uppercase mb-2">
            DB INDUSTRIE • ENTREPRISES, INSTITUTIONS &amp; PROMOTIONS
          </p>
          <h1 className="font-serif-title text-3xl sm:text-4xl lg:text-5xl font-bold text-white max-w-3xl leading-tight">
            Manufacture Corporate &amp; Prototypage sur Échantillon
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 mt-4 max-w-2xl leading-relaxed">
            Insignes institutionnels, cadeaux protocolaires et pièces de promotion usinés sur acier
            316L inaltérable. Validez un échantillon physique avant toute mise en production.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10">
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
              <Layers className="w-5 h-5 text-[#c59a3f] mb-3" strokeWidth={1.5} />
              <h2 className="text-sm font-semibold text-white">1. Échantillon &amp; Validation</h2>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Recevez un échantillon d&apos;atelier ou un prototype gravé à votre blason pour
                valider la matière et le rendu.
              </p>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
              <Sparkles className="w-5 h-5 text-[#c59a3f] mb-3" strokeWidth={1.5} />
              <h2 className="text-sm font-semibold text-white">2. Gravure Micrométrique</h2>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Marquage laser haute précision, découpe sur mesure et personnalisation nominative
                pièce par pièce.
              </p>
            </div>
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
              <ShieldCheck className="w-5 h-5 text-[#c59a3f] mb-3" strokeWidth={1.5} />
              <h2 className="text-sm font-semibold text-white">3. Production &amp; Livraison</h2>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Fabrication en série contrôlée en atelier et livraison en écrins individuels dans
                toute la sous-région.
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
              GAMMES MANUFACTURÉES
            </p>
            <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
              Nos créations pour organisations
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
            {corporateCategories.map((corp) => (
              <div
                key={corp.id}
                className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col"
              >
                <div className="bg-gray-50 rounded-lg aspect-square p-2 mb-3 overflow-hidden">
                  <Image
                    src={corp.imageUrl}
                    alt={corp.name}
                    width={240}
                    height={240}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="text-sm font-bold text-gray-900">{corp.name}</h3>
                <p className="text-xs text-gray-600 mt-1 flex-grow leading-relaxed">
                  {corp.description}
                </p>
                <p className="text-[11px] font-semibold text-[#b58b38] mt-3 pt-2 border-t border-gray-100">
                  Série conseillée : dès {corp.minQty} pcs
                </p>
              </div>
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

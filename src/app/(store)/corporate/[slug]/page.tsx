import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Layers } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CorporateSamplesShowcase } from "@/components/store/CorporateSamplesShowcase";
import { CorporateFormClient } from "@/components/store/CorporateFormClient";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { getStoreConfig } from "@/lib/settings";

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const gamme = await prisma.corporateCategory.findUnique({ where: { slug } });
  if (!gamme) return { title: "Gamme introuvable | Dollars Bijoux" };

  return {
    title: `${gamme.name} — Réalisations & Échantillons | Dollars Bijoux Entreprises`,
    description: `${gamme.description} Découvrez nos réalisations déjà produites par DB INDUSTRY, commandez un échantillon payant ou demandez un devis.`,
    alternates: { canonical: `/corporate/${gamme.slug}` },
  };
}

export default async function CorporateCategoryDetailPage({ params }: Props) {
  const { slug } = await params;

  const [gamme, allCategories, allSamples, storeConfig] = await Promise.all([
    prisma.corporateCategory.findUnique({ where: { slug } }),
    prisma.corporateCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.corporateSample.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    getStoreConfig(),
  ]);

  if (!gamme) notFound();

  const normalizedName = gamme.name.toLowerCase();
  const matchingSamples = allSamples.filter((s) => {
    const label = s.categoryLabel.toLowerCase();
    return (
      label === normalizedName ||
      label.includes(normalizedName.split(" ")[0]) ||
      normalizedName.includes(label.split(" ")[0])
    );
  });

  const otherCategories = allCategories.filter((c) => c.slug !== gamme.slug);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Entreprises", path: "/corporate" },
          { name: gamme.name, path: `/corporate/${gamme.slug}` },
        ])}
      />

      {/* Hero Gamme */}
      <section className="bg-[#1d1d1f] text-white py-10 sm:py-14 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-neutral-400 mb-4 flex items-center gap-2 flex-wrap">
            <Link href="/" className="hover:text-white">
              Accueil
            </Link>
            <span>/</span>
            <Link href="/corporate" className="hover:text-white">
              Entreprises
            </Link>
            <span>/</span>
            <span className="text-neutral-200">{gamme.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-[11px] tracking-[0.22em] font-semibold text-[#c59a3f] uppercase">
                DB INDUSTRY • RÉALISATIONS &amp; ÉCHANTILLONS
              </p>
              <h1 className="font-serif-title text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
                {gamme.name}
              </h1>
              <p className="text-sm sm:text-base text-neutral-300 max-w-2xl leading-relaxed">
                {gamme.description}
              </p>
              <p className="text-xs font-semibold text-[#d7aa52]">
                Quantité conseillée : dès {gamme.minQty} pièces · Échantillon payant disponible
                avant série (100 % déduit de la commande finale)
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {matchingSamples.length > 0 && (
                  <a
                    href="#echantillons"
                    className="inline-flex items-center gap-2 bg-[#d7aa52] hover:bg-[#c59a3f] text-black text-xs sm:text-sm font-semibold px-5 py-3 rounded-lg transition"
                  >
                    <Layers className="w-4 h-4" strokeWidth={1.75} />
                    <span>Voir les exemples &amp; commander un échantillon</span>
                  </a>
                )}
                <a
                  href="#devis"
                  className="inline-flex items-center gap-2 border border-neutral-500 hover:border-[#d7aa52] text-white hover:text-[#d7aa52] text-xs sm:text-sm font-medium px-5 py-3 rounded-lg transition"
                >
                  <FileText className="w-4 h-4" strokeWidth={1.75} />
                  <span>Demander un devis</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="bg-white rounded-2xl p-4 aspect-square max-w-[260px] mx-auto flex items-center justify-center border border-neutral-700">
                <Image
                  src={gamme.imageUrl}
                  alt={gamme.name}
                  width={260}
                  height={260}
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Exemples déjà réalisés & échantillons payants pour cette gamme */}
      {matchingSamples.length > 0 ? (
        <CorporateSamplesShowcase
          samples={matchingSamples}
          eyebrow={`EXEMPLES DÉJÀ RÉALISÉS • ${gamme.name.toUpperCase()}`}
          heading={`Nos réalisations « ${gamme.name} »`}
          subheading="Cliquez sur « Commander & Payer » pour recevoir un échantillon physique (payant, 100 % déduit de votre commande finale) ou demandez un devis personnalisé."
        />
      ) : (
        <section className="py-12 bg-white border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
              SUR MESURE • {gamme.name}
            </p>
            <h2 className="font-serif-title text-2xl font-bold text-gray-900">
              Demandez un prototype à votre logo
            </h2>
            <p className="text-sm text-gray-600 max-w-xl mx-auto">
              Nos ateliers DB INDUSTRY fabriquent votre échantillon test sur mesure avant le
              lancement de la série. Remplissez le formulaire ci-dessous pour recevoir votre
              échantillon et votre devis.
            </p>
          </div>
        </section>
      )}

      {/* Formulaire devis & échantillon pré-sélectionné sur cette gamme */}
      <section className="py-12 sm:py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8" id="devis">
        <CorporateFormClient
          corporateCategories={allCategories.map((c) => c.name)}
          initialType="DEVIS_ET_ECHANTILLON"
          initialCategory={gamme.name}
          whatsappNumber={storeConfig.whatsappNumber}
        />
      </section>

      {/* Autres gammes entreprises */}
      <section className="py-10 bg-[#faf8f5] border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif-title text-xl font-bold text-gray-900">
              Autres créations pour entreprises
            </h2>
            <Link
              href="/corporate"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 hover:text-black"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Toutes les gammes</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {otherCategories.map((c) => (
              <Link
                key={c.id}
                href={`/corporate/${c.slug}`}
                className="bg-white border border-gray-200 hover:border-black rounded-xl p-3 flex items-center gap-3 transition"
              >
                <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 p-1 shrink-0 overflow-hidden">
                  <Image
                    src={c.imageUrl}
                    alt={c.name}
                    width={48}
                    height={48}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-900 truncate">{c.name}</p>
                  <p className="text-[11px] text-[#b58b38]">dès {c.minQty} pièces</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

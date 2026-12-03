import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { EDITORIAL_GUIDES } from "@/lib/guides";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Guides & Conseils Atelier — Tailles, Métaux & Promotions",
  description:
    "Guides pratiques des maîtres bijoutiers Dollars Bijoux - DB Industrie : mesurer sa taille de bague, choisir entre Acier 316L et Argent 925, organiser une commande de promotion.",
  alternates: {
    canonical: "/guides",
  },
};

export default function GuidesIndexPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Guides & Conseils Atelier", path: "/guides" },
        ])}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#b58b38]">
            SAVOIR-FAIRE JOAILLIER &amp; MANUFACTURE
          </p>
          <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
            Guides &amp; Conseils de l&apos;Atelier
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed">
            Retrouvez les recommandations techniques de nos graveurs et bijoutiers pour choisir la bonne taille, sélectionner l&apos;alliage adapté et piloter vos projets de promotion ou de médailles d&apos;entreprise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {EDITORIAL_GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group bg-white border border-gray-200 hover:border-black rounded-2xl p-6 flex flex-col justify-between transition shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#b58b38]">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {guide.categoryLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-gray-400 font-medium">
                    <Clock className="w-3 h-3" />
                    {guide.readingTime}
                  </span>
                </div>

                <h2 className="font-serif-title text-xl font-bold text-gray-900 group-hover:text-[#b58b38] transition leading-snug">
                  {guide.title}
                </h2>

                <p className="text-xs text-gray-600 leading-relaxed">{guide.excerpt}</p>
              </div>

              <div className="pt-5 mt-6 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-gray-900">
                <span>Lire le guide complet</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

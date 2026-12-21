import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Ruler } from "lucide-react";
import { EDITORIAL_GUIDES } from "@/lib/guides";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Guide des tailles — Trouver ma taille en deux minutes | Dollars Bijoux",
  description:
    "Trouvez votre taille de bague, gourmette, chaîne et chaîne de reins en deux minutes grâce au guide des tailles Dollars Bijoux.",
  alternates: {
    canonical: "/guides",
  },
};

const RING_SIZES = [
  { taille: "50", tour: "50 mm", diametre: "15,9 mm" },
  { taille: "52", tour: "52 mm", diametre: "16,6 mm" },
  { taille: "54", tour: "54 mm", diametre: "17,2 mm" },
  { taille: "56", tour: "56 mm", diametre: "17,8 mm" },
  { taille: "58", tour: "58 mm", diametre: "18,5 mm" },
  { taille: "60", tour: "60 mm", diametre: "19,1 mm" },
  { taille: "62", tour: "62 mm", diametre: "19,7 mm" },
  { taille: "64", tour: "64 mm", diametre: "20,4 mm" },
  { taille: "66", tour: "66 mm", diametre: "21,0 mm" },
];

export default function GuidesIndexPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Guide des tailles", path: "/guides" },
        ])}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
        {/* Main Size Guide */}
        <section className="space-y-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#b58b38] inline-flex items-center gap-1.5">
              <Ruler className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Guide des tailles</span>
            </p>
            <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
              Trouver ma taille en deux minutes
            </h1>
          </div>

          {/* Bague */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="space-y-3">
              <h2 className="font-serif-title text-xl sm:text-2xl font-bold text-gray-900">
                Bague
              </h2>
              <ol className="list-decimal list-inside space-y-1.5 text-sm text-gray-700 leading-relaxed">
                <li>Enroulez une bande de papier autour du doigt, sans serrer.</li>
                <li>Marquez l&rsquo;endroit où elle se rejoint, puis mesurez en millimètres.</li>
                <li>
                  Cherchez la mesure dans le tableau. Entre deux tailles, prenez la plus grande.
                </li>
              </ol>
            </div>

            <div className="overflow-x-auto border border-gray-200 rounded-xl">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#faf8f5] border-b border-gray-200 text-[11px] uppercase tracking-wider text-gray-500">
                    <th className="py-3 px-4 font-semibold">Taille</th>
                    <th className="py-3 px-4 font-semibold">Tour de doigt</th>
                    <th className="py-3 px-4 font-semibold">Diamètre intérieur</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {RING_SIZES.map((row) => (
                    <tr key={row.taille}>
                      <td className="py-2.5 px-4 font-bold text-gray-900">{row.taille}</td>
                      <td className="py-2.5 px-4 text-gray-700">{row.tour}</td>
                      <td className="py-2.5 px-4 text-gray-700">{row.diametre}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-[#faf8f5] border border-[#e8d6ad] rounded-xl p-4 text-xs sm:text-sm text-gray-700 leading-relaxed">
              <strong className="text-gray-900">Conseil :</strong> Mesurez le soir, quand le doigt
              est un peu plus fort. Pour une surprise, mesurez l&rsquo;intérieur d&rsquo;une bague
              que la personne porte déjà.
            </div>
          </div>

          {/* Gourmette, Chaîne, Chaîne de reins */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 space-y-1.5">
              <h2 className="font-serif-title text-lg font-bold text-gray-900">Gourmette</h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Mesurez le tour du poignet, puis ajoutez 1,5 à 2 cm pour qu&rsquo;elle bouge
                librement.
              </p>
            </div>

            <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 space-y-1.5">
              <h2 className="font-serif-title text-lg font-bold text-gray-900">Chaîne</h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Posez une ficelle autour du cou à la hauteur voulue, puis mesurez-la.
              </p>
            </div>

            <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 space-y-1.5">
              <h2 className="font-serif-title text-lg font-bold text-gray-900">Chaîne de reins</h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Mesurez à l&rsquo;endroit exact où vous la porterez, debout et sans serrer.
              </p>
            </div>
          </div>
        </section>

        {/* Additional Editorial Guides */}
        <section className="space-y-5 pt-4 border-t border-gray-200">
          <h2 className="font-serif-title text-xl sm:text-2xl font-bold text-gray-900">
            Autres guides de l&rsquo;atelier
          </h2>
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

                  <h3 className="font-serif-title text-lg font-bold text-gray-900 group-hover:text-[#b58b38] transition leading-snug">
                    {guide.title}
                  </h3>

                  <p className="text-xs text-gray-600 leading-relaxed">{guide.excerpt}</p>
                </div>

                <div className="pt-4 mt-5 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-gray-900">
                  <span>Lire le guide</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

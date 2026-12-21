import type { Metadata } from "next";
import Link from "next/link";
import { STORE_FAQ } from "@/lib/faq";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd, buildFaqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Questions Fréquentes (FAQ) — Commande, Paiement Mobile Money & Livraison",
  description:
    "Toutes les réponses sur nos bijoux en Acier 316L, délais de gravure laser et d'impression, paiement Orange Money / MTN MoMo, suivi de commande et guide des tailles.",
  alternates: {
    canonical: "/faq",
  },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={buildFaqJsonLd(STORE_FAQ)} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Questions fréquentes", path: "/faq" },
        ])}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
        <div className="space-y-2">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
            CENTRE D&apos;AIDE • DOLLARS BIJOUX
          </p>
          <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
            Questions fréquentes
          </h1>
          <p className="text-sm text-gray-600">
            Tout savoir pour commander, payer par Mobile Money et suivre votre création en toute autonomie.
          </p>
        </div>

        <div className="divide-y divide-gray-200 bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
          {STORE_FAQ.map((item) => (
            <details key={item.id} className="group p-5 sm:p-6" open={item.id === "comment-commander"}>
              <summary className="list-none flex items-center justify-between gap-4 cursor-pointer font-semibold text-sm sm:text-base text-gray-900">
                <span>{item.question}</span>
                <span className="text-xs font-mono text-[#b58b38] group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <p className="mt-3 text-xs sm:text-sm text-gray-600 leading-relaxed">{item.answer}</p>
            </details>
          ))}
        </div>

        <div className="bg-[#faf8f5] border border-gray-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="font-serif-title text-lg font-bold text-gray-900">
              Suivez votre commande ou explorez nos créations
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Suivi en direct par référence ou numéro de téléphone, sans attendre de réponse.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/suivi"
              className="bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition"
            >
              Suivre ma commande
            </Link>
            <Link
              href="/catalogue"
              className="border border-gray-300 hover:border-black bg-white text-gray-900 text-xs font-semibold px-4 py-2.5 rounded-lg transition"
            >
              Voir le catalogue
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

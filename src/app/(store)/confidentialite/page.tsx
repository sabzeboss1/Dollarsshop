import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique de confidentialité — Dollars Bijoux SARL",
  description:
    "Comment Dollars Bijoux SARL collecte, utilise et protège vos données personnelles et les cookies.",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
          DONNÉES PERSONNELLES
        </p>
        <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
          Politique de confidentialité
        </h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 text-sm text-gray-700 leading-relaxed space-y-4">
        <p>
          Nous demandons votre nom, votre téléphone, votre adresse de livraison et les textes ou
          images à graver. Ils servent à fabriquer, livrer et suivre votre commande. Nous les
          transmettons seulement aux personnes qui fabriquent, livrent ou encaissent votre
          commande. Nous ne les vendons pas.
        </p>
        <p>
          Le site utilise le pixel Facebook pour mesurer nos publicités, si vous l&rsquo;acceptez.
        </p>
        <p>
          Pour consulter, corriger ou supprimer vos données, écrivez à{" "}
          <a
            href="mailto:direction@dollarsbijoux.com"
            className="text-gray-900 font-medium underline hover:text-[#b58b38]"
          >
            direction@dollarsbijoux.com
          </a>
          .
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions légales",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <h1 className="font-serif-title text-3xl font-bold text-gray-900">Mentions légales</h1>
      <div className="text-sm text-gray-600 space-y-4 leading-relaxed">
        <p>
          Le présent site est édité par <strong>Dollars Bijoux — DB Industrie</strong>, atelier de
          joaillerie contemporaine, gravure personnalisée et manufacture d&apos;orfèvrerie
          corporate.
        </p>
        <p>
          Tous les textes, photographies, visuels, logos et éléments graphiques présents sur le site
          sont la propriété exclusive de Dollars Bijoux - DB Industrie. Toute reproduction sans
          autorisation écrite préalable est interdite.
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "À propos — Dollars Bijoux & DB Industrie",
  description:
    "Découvrez la maison Dollars Bijoux et sa manufacture DB Industrie : joaillerie acier 316L, gravure personnalisée et production corporate.",
  alternates: { canonical: "/a-propos" },
};

export default function AProposPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
      <div>
        <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
          NOTRE MAISON
        </p>
        <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
          Dollars Bijoux — DB Industrie
        </h1>
      </div>

      <div className="prose prose-sm max-w-none text-gray-600 space-y-4 leading-relaxed">
        <p>
          <strong>Dollars Bijoux</strong> réunit l&apos;exigence de la joaillerie contemporaine et
          la rigueur d&apos;une manufacture industrielle à travers <strong>DB Industrie</strong>.
        </p>
        <p>
          Nous concevons, gravons et assemblons des pièces durables en acier chirurgical 316L et
          finition or 18K pour trois univers complémentaires : les particuliers à la recherche de
          bijoux inaltérables, les corps de métier souhaitant porter avec fierté les symboles de
          leur vocation, et les entreprises ou institutions exigeant des cadeaux protocolaires
          irréprochables.
        </p>
        <p>
          Chaque pièce passe par un contrôle qualité rigoureux en atelier avant remise ou
          expédition dans la sous-région.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 pt-4">
        <Link
          href="/catalogue"
          className="bg-black text-white text-xs font-medium px-5 py-3 rounded-lg hover:bg-neutral-800 transition"
        >
          Explorer le catalogue
        </Link>
        <Link
          href="/corporate"
          className="border border-gray-300 hover:border-black text-gray-800 text-xs font-medium px-5 py-3 rounded-lg transition"
        >
          Découvrir l&apos;Espace Corporate
        </Link>
      </div>
    </div>
  );
}

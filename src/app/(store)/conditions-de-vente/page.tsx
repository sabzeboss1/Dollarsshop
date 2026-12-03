import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions générales de vente",
  alternates: { canonical: "/conditions-de-vente" },
};

export default function ConditionsDeVentePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <h1 className="font-serif-title text-3xl font-bold text-gray-900">
        Conditions générales de vente
      </h1>
      <div className="text-sm text-gray-600 space-y-4 leading-relaxed">
        <p>
          <strong>Prix &amp; Devise :</strong> Tous les prix affichés sur le catalogue particuliers
          sont exprimés en Francs CFA (XAF).
        </p>
        <p>
          <strong>Règlement :</strong> Pour les commandes particuliers, le règlement s&apos;effectue
          actuellement en <strong>paiement à la livraison</strong> après confirmation téléphonique
          de votre commande.
        </p>
        <p>
          <strong>Pièces personnalisées &amp; Corporate :</strong> Les gravures nominatives et
          fabrications en série (DB Industrie) font l&apos;objet d&apos;une validation préalable
          (bon à graver ou échantillon physique).
        </p>
      </div>
    </div>
  );
}

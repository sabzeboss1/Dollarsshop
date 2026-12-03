import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <h1 className="font-serif-title text-3xl font-bold text-gray-900">
        Politique de confidentialité
      </h1>
      <div className="text-sm text-gray-600 space-y-4 leading-relaxed">
        <p>
          Les données collectées lors d&apos;une commande ou d&apos;une demande d&apos;échantillon
          / devis corporate (nom, téléphone, adresse de livraison, e-mail, fichiers logo) sont
          utilisées exclusivement par Dollars Bijoux - DB Industrie pour traiter votre demande et
          assurer la livraison.
        </p>
        <p>
          Vos données ne sont jamais revendues à des tiers. Vous pouvez demander la modification ou
          la suppression de vos informations en écrivant à contact@dollarsbijoux.com.
        </p>
      </div>
    </div>
  );
}

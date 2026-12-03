import type { Metadata } from "next";
import { TrackingClient } from "@/components/store/TrackingClient";

export const metadata: Metadata = {
  title: "Suivi de commande & dossier échantillon",
  description:
    "Suivez en temps réel l'avancement de votre commande Dollars Bijoux (CMD) ou de votre demande d'échantillon / devis DB Industrie (ECH / DEV).",
  alternates: { canonical: "/suivi" },
};

export default async function SuiviPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-8">
        <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
          SUIVI EN TEMPS RÉEL
        </p>
        <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
          Suivre ma commande ou mon échantillon
        </h1>
        <p className="text-sm text-gray-600 mt-2">
          Saisissez votre référence (<strong>CMD-...</strong>, <strong>ECH-...</strong> ou{" "}
          <strong>DEV-...</strong>) et votre téléphone pour consulter le statut exact en atelier.
        </p>
      </div>

      <TrackingClient initialRef={params.ref || ""} />
    </div>
  );
}

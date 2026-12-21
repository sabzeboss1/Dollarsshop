import type { Metadata } from "next";
import { TrackingClient } from "@/components/store/TrackingClient";

export const metadata: Metadata = {
  title: "Où en est mon bijou ? — Suivre ma commande | Dollars Bijoux",
  description:
    "Entrez votre numéro de commande et votre numéro de téléphone pour suivre l'avancement de votre bijou Dollars Bijoux et consulter nos délais de livraison.",
  alternates: { canonical: "/suivi" },
};

export default async function SuiviPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <div>
        <div className="mb-8">
          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
            SUIVRE MA COMMANDE
          </p>
          <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
            Où en est mon bijou ?
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            Entrez votre numéro de commande et votre numéro de téléphone.
          </p>
        </div>

        <TrackingClient initialRef={params.ref || ""} />
      </div>

      {/* Délais et livraison */}
      <section className="bg-[#faf8f5] border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1">
            DÉLAIS ET LIVRAISON
          </p>
          <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
            Quand recevrai-je mon bijou ?
          </h2>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#f7f5f0] border-b border-gray-200 text-[11px] uppercase tracking-wider text-gray-500">
                <th className="py-3 px-4 font-semibold">Votre commande</th>
                <th className="py-3 px-4 font-semibold">Délai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="py-3.5 px-4 font-semibold text-gray-900">Bijou argenté</td>
                <td className="py-3.5 px-4 text-gray-700">3 jours</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-gray-900">Bijou doré</td>
                <td className="py-3.5 px-4 text-gray-700">
                  Livraison tous les samedis, pour une commande validée avant le jeudi 11h
                </td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-semibold text-gray-900">
                  Commande d&rsquo;entreprise
                </td>
                <td className="py-3.5 px-4 text-gray-700">Délai indiqué sur le devis</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
          Le délai commence quand vous avez validé le dessin et le texte, et versé l&rsquo;acompte
          de 70 % pour un bijou personnalisé. Pour les autres villes, ajoutez le temps de transport.
        </p>
      </section>
    </div>
  );
}

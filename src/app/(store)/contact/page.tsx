import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Mail, MapPin, Building2 } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/utils";
import { getStoreConfig } from "@/lib/settings";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact — Atelier & Service Client",
  description:
    "Contactez Dollars Bijoux - DB Industrie pour une commande particulière, une gravure personnalisée ou un échantillon corporate.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const config = await getStoreConfig();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
          ATELIER &amp; SERVICE CLIENT
        </p>
        <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
          Nous contacter
        </h1>
        <p className="text-sm text-gray-600 mt-2 max-w-2xl">
          Une question sur une taille, une gravure ou une livraison ? Notre équipe vous accompagne
          rapidement.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <Phone className="w-5 h-5 text-[#c59a3f] mb-3" strokeWidth={1.75} />
          <h2 className="text-sm font-bold text-gray-900">Téléphone &amp; WhatsApp</h2>
          <p className="text-xs font-semibold text-gray-800 mt-1">{config.contactPhone}</p>
          <p className="text-xs text-gray-500 mt-1">
            Commandes particuliers et suivi de livraison.
          </p>
          <a
            href={buildWhatsAppLink(
              "Bonjour Dollars Bijoux, j'aimerais obtenir un renseignement.",
              config.whatsappNumber
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 text-xs font-semibold text-gray-900 hover:text-[#b58b38] underline"
          >
            Démarrer une conversation WhatsApp →
          </a>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <Mail className="w-5 h-5 text-[#c59a3f] mb-3" strokeWidth={1.75} />
          <h2 className="text-sm font-bold text-gray-900">Service Commercial</h2>
          <p className="text-xs font-semibold text-gray-800 mt-1">{config.contactEmail}</p>
          <p className="text-xs text-gray-500 mt-3">Réponse sous 24h ouvrées.</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <MapPin className="w-5 h-5 text-[#c59a3f] mb-3" strokeWidth={1.75} />
          <h2 className="text-sm font-bold text-gray-900">Atelier &amp; Expéditions</h2>
          <p className="text-xs font-semibold text-gray-800 mt-1">{config.atelierCity}</p>
          <p className="text-xs text-gray-500 mt-1">{config.deliveryNote}</p>
        </div>
      </div>

      <div className="mt-10 bg-[#faf8f5] border border-gray-200 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <Building2 className="w-5 h-5 text-[#b58b38] shrink-0 mt-0.5" strokeWidth={1.75} />
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Vous représentez une entreprise, une institution ou une promotion ?
            </h2>
            <p className="text-xs text-gray-600 mt-1">
              Utilisez notre portail dédié pour demander un échantillon physique ou un devis
              corporate.
            </p>
          </div>
        </div>
        <Link
          href="/corporate"
          className="shrink-0 bg-black hover:bg-neutral-800 text-white text-xs font-medium px-5 py-3 rounded-lg transition text-center"
        >
          Espace Corporate
        </Link>
      </div>
    </div>
  );
}

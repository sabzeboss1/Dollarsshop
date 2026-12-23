import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Mail, MapPin, Building2, Clock } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/utils";
import { getStoreConfig } from "@/lib/settings";
import { ContactFormClient } from "@/components/store/ContactFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact — Parlons de votre bijou | Dollars Bijoux",
  description:
    "Contactez Dollars Bijoux sur WhatsApp, par téléphone ou à notre boutique de Yaoundé. À Douala, nous recevons sur rendez-vous.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ objet?: string }>;
}) {
  const [config, params] = await Promise.all([getStoreConfig(), searchParams]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      <div>
        <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
          CONTACT
        </p>
        <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
          Parlons de votre bijou
        </h1>
        <p className="text-sm sm:text-base text-gray-600 mt-2 max-w-2xl leading-relaxed">
          Le plus rapide, c&rsquo;est WhatsApp. Vous pouvez aussi nous appeler ou passer à la
          boutique de Yaoundé. À Douala, nous recevons sur rendez-vous.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        {/* Form */}
        <div className="lg:col-span-7">
          <ContactFormClient
            whatsappNumber={config.whatsappNumber}
            initialSubject={params.objet}
          />
        </div>

        {/* Direct coordinates */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
              <Phone className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
              <span>WhatsApp &amp; appels</span>
            </div>
            <p className="text-xs text-gray-700">
              <strong className="text-gray-900">Yaoundé :</strong> 694 57 76 71 · 675 42 94 70
            </p>
            <p className="text-xs text-gray-700">
              <strong className="text-gray-900">Douala :</strong> 698 63 73 47
            </p>
            <a
              href={buildWhatsAppLink(
                "Bonjour Dollars Bijoux, je souhaite parler de mon bijou.",
                config.whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block pt-1 text-xs font-semibold text-gray-900 hover:text-[#b58b38] underline"
            >
              Écrire sur WhatsApp →
            </a>
          </div>

          <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
              <MapPin className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
              <span>Où nous trouver</span>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              <strong className="text-gray-900">Yaoundé :</strong> Carrefour Intendance, avenue
              Kennedy, montée Camer-co, immeuble Double-T Créative.
            </p>
            <p className="text-xs text-gray-700 leading-relaxed">
              <strong className="text-gray-900">Douala (sur rendez-vous) :</strong> Logpom, à notre
              unité de production, uniquement sur rendez-vous. Écrivez-nous au 698 63 73 47.
            </p>
          </div>

          <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
              <Mail className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
              <span>E-mail &amp; Horaires</span>
            </div>
            <p className="text-xs text-gray-700">
              <a
                href="mailto:direction@dollarsbijoux.com"
                className="font-semibold text-gray-900 hover:text-[#b58b38]"
              >
                direction@dollarsbijoux.com
              </a>
            </p>
            <p className="text-xs text-gray-600 inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#b58b38]" />
              <span>Lundi à vendredi : 9h à 17h · Samedi : 9h à 16h</span>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <Building2 className="w-5 h-5 text-[#b58b38] shrink-0 mt-0.5" strokeWidth={1.75} />
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Vous commandez pour une entreprise, une institution ou une promotion ?
            </h2>
            <p className="text-xs text-gray-600 mt-1">
              Demandez un échantillon ou un devis sur notre page dédiée aux entreprises.
            </p>
          </div>
        </div>
        <Link
          href="/corporate"
          className="shrink-0 bg-black hover:bg-neutral-800 text-white text-xs font-medium px-5 py-3 rounded-lg transition text-center"
        >
          Espace Entreprises
        </Link>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  X,
  Search,
  Ruler,
  Truck,
  ChevronDown,
  MessageCircle,
  BookOpen,
} from "lucide-react";
import { STORE_FAQ } from "@/lib/faq";
import { buildWhatsAppLink } from "@/lib/utils";
import { SizeGuideModal } from "@/components/store/SizeGuideModal";

export function HelpDrawer({ whatsappNumber }: { whatsappNumber?: string }) {
  const [open, setOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(STORE_FAQ[0].id);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ouvrir le centre d'aide"
        className="print:hidden fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40 inline-flex items-center gap-2 bg-[#141414] hover:bg-black text-white border border-[#c59a3f]/60 shadow-lg px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full transition cursor-pointer"
      >
        <HelpCircle className="w-4 h-4 text-[#d7aa52] shrink-0" strokeWidth={1.75} />
        <span className="text-[11px] font-semibold tracking-wide">Besoin d&apos;aide ?</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full sm:max-w-md bg-white h-full flex flex-col shadow-2xl">
            <div className="px-5 py-4 bg-[#141414] text-white flex items-center justify-between border-b border-neutral-800">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d7aa52]">
                  CENTRE D&apos;AIDE AUTONOME
                </p>
                <h2 className="font-serif-title text-lg font-bold text-white">
                  Comment pouvons-nous vous aider ?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer l'aide"
                className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Quick self-service actions */}
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/suivi"
                  onClick={() => setOpen(false)}
                  className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-[#faf8f5] border border-gray-200 hover:border-black transition"
                >
                  <Search className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
                  <span className="text-xs font-bold text-gray-900">Suivre ma commande</span>
                  <span className="text-[11px] text-gray-500">Par référence ou téléphone</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setSizeGuideOpen(true);
                  }}
                  className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-[#faf8f5] border border-gray-200 hover:border-black transition text-left cursor-pointer"
                >
                  <Ruler className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
                  <span className="text-xs font-bold text-gray-900">Guide des tailles</span>
                  <span className="text-[11px] text-gray-500">Bagues, chaînes, bracelets</span>
                </button>

                <Link
                  href="/guides"
                  onClick={() => setOpen(false)}
                  className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-[#faf8f5] border border-gray-200 hover:border-black transition"
                >
                  <BookOpen className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
                  <span className="text-xs font-bold text-gray-900">Guides &amp; Entretien</span>
                  <span className="text-[11px] text-gray-500">Acier 316L, Or 18K, mesures</span>
                </Link>

                <Link
                  href="/faq"
                  onClick={() => setOpen(false)}
                  className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-[#faf8f5] border border-gray-200 hover:border-black transition"
                >
                  <Truck className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
                  <span className="text-xs font-bold text-gray-900">Livraison &amp; Paiement</span>
                  <span className="text-[11px] text-gray-500">Délais, OM, MTN MoMo</span>
                </Link>
              </div>

              {/* Instant FAQ Accordion */}
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">
                  QUESTIONS FRÉQUENTES
                </p>
                <div className="divide-y divide-gray-200 border border-gray-200 rounded-xl overflow-hidden bg-white">
                  {STORE_FAQ.slice(0, 5).map((item) => {
                    const isExpanded = openFaqId === item.id;
                    return (
                      <div key={item.id}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isExpanded ? null : item.id)}
                          className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 text-xs font-semibold text-gray-900 hover:bg-[#faf8f5] transition cursor-pointer"
                        >
                          <span>{item.question}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-gray-400 shrink-0 transition-transform ${
                              isExpanded ? "rotate-180 text-black" : ""
                            }`}
                          />
                        </button>
                        {isExpanded && (
                          <p className="px-4 pb-3.5 text-xs text-gray-600 leading-relaxed">
                            {item.answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Last resort contact */}
              <div className="pt-3 border-t border-gray-200 text-center space-y-2">
                <p className="text-[11px] text-gray-500">
                  Vous n&apos;avez pas trouvé votre réponse dans l&apos;aide ?
                </p>
                <a
                  href={buildWhatsAppLink(
                    "Bonjour Dollars Bijoux, j'ai consulté l'aide du site mais j'ai une question spécifique.",
                    whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-gray-700 hover:text-black border border-gray-300 hover:border-black px-4 py-2 rounded-lg transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Contacter l&apos;atelier en dernier recours</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </>
  );
}

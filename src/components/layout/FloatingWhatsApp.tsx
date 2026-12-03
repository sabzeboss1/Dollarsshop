"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/utils";

export function FloatingWhatsApp({ whatsappNumber }: { whatsappNumber?: string }) {
  const pathname = usePathname();

  let promptMessage =
    "Bonjour Dollars Bijoux, je souhaite être conseillé(e) par l'atelier pour une création.";

  if (pathname?.startsWith("/corporate")) {
    promptMessage =
      "Bonjour DB Industrie, je souhaite échanger au sujet d'un projet Corporate / Échantillons.";
  } else if (pathname?.startsWith("/metiers/")) {
    promptMessage = `Bonjour Dollars Bijoux, j'ai une question concernant une pièce de Corps de Métier (${pathname}).`;
  } else if (pathname?.startsWith("/bijoux/")) {
    promptMessage = `Bonjour Dollars Bijoux, je consulte la création ${pathname} et souhaite un conseil de personnalisation.`;
  } else if (pathname?.startsWith("/promotion/")) {
    promptMessage =
      "Bonjour Dollars Bijoux, j'ai une question concernant notre liste de promotion en cours.";
  }

  return (
    <a
      href={buildWhatsAppLink(promptMessage, whatsappNumber)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter l'atelier sur WhatsApp"
      className="print:hidden fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 bg-[#141414] hover:bg-black text-white border border-[#c59a3f]/60 shadow-lg px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full transition group"
    >
      <MessageCircle
        className="w-4 h-4 text-[#d7aa52] group-hover:scale-105 transition-transform shrink-0"
        strokeWidth={1.75}
      />
      <span className="text-[11px] font-semibold tracking-wide hidden sm:inline">
        Conseiller Atelier
      </span>
    </a>
  );
}

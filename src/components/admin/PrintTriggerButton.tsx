"use client";

import Link from "next/link";
import { Printer, ArrowLeft } from "lucide-react";

export function PrintTriggerButton({ backHref }: { backHref: string }) {
  return (
    <div className="print:hidden flex items-center justify-between gap-3 mb-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-black"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Retour</span>
      </Link>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition cursor-pointer"
      >
        <Printer className="w-4 h-4" />
        <span>Imprimer / Enregistrer en PDF</span>
      </button>
    </div>
  );
}

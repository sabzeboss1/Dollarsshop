"use client";

import { useState } from "react";
import { X, Ruler } from "lucide-react";

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const RING_SIZES = [
  { fr: "50", mm: "50 mm", dia: "15,9 mm" },
  { fr: "52", mm: "52 mm", dia: "16,5 mm" },
  { fr: "54", mm: "54 mm", dia: "17,2 mm" },
  { fr: "56", mm: "56 mm", dia: "17,8 mm" },
  { fr: "58", mm: "58 mm", dia: "18,5 mm" },
  { fr: "60", mm: "60 mm", dia: "19,1 mm" },
  { fr: "62", mm: "62 mm", dia: "19,7 mm" },
  { fr: "64", mm: "64 mm", dia: "20,4 mm" },
  { fr: "66", mm: "66 mm", dia: "21,0 mm" },
  { fr: "68", mm: "68 mm", dia: "21,6 mm" },
];

const CHAIN_SIZES = [
  { length: "45 cm", style: "Ras de cou / Clavicule (Femme ou fin)" },
  { length: "50 cm", style: "Classique standard (Homme & Femme)" },
  { length: "55 cm", style: "Sous la clavicule — idéal avec pendentif" },
  { length: "60 cm", style: "Mi-torse — rendu affirmé" },
  { length: "65 cm", style: "Longue — port ample sur vêtement" },
];

const BRACELET_SIZES = [
  { label: "S (17 cm)", wrist: "Poignet fin (15 – 16 cm)" },
  { label: "M (19 cm)", wrist: "Poignet standard (17 – 18 cm)" },
  { label: "L (21 cm)", wrist: "Poignet fort (19 – 20 cm)" },
  { label: "XL (23 cm)", wrist: "Poignet large (21 – 22 cm)" },
];

export function SizeGuideModal({ open, onClose }: SizeGuideModalProps) {
  const [tab, setTab] = useState<"bagues" | "chaines" | "bracelets">("bagues");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-white border border-gray-200 rounded-xl shadow-2xl max-w-xl w-full max-h-[88vh] flex flex-col z-10 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
            <h3 className="font-serif-title text-lg font-bold text-gray-900">
              Guide des tailles — Atelier
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:text-black hover:bg-gray-100 cursor-pointer"
            aria-label="Fermer le guide des tailles"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="grid grid-cols-3 bg-[#f1f2f4] rounded-lg p-1 text-xs font-medium">
            {[
              { id: "bagues" as const, label: "Bagues & Chevalières" },
              { id: "chaines" as const, label: "Chaînes" },
              { id: "bracelets" as const, label: "Gourmettes" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-2 px-2 rounded-md transition cursor-pointer ${
                  tab === t.id ? "bg-white text-black font-semibold shadow-xs" : "text-gray-500"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {tab === "bagues" && (
            <>
              <div className="bg-[#faf8f5] border border-[#e8d6ad] rounded-lg p-3.5 text-gray-700 leading-relaxed">
                <strong>Astuce rapide :</strong> Enroulez une fine bandelette de papier autour de la
                base de votre doigt (sans serrer), marquez le croisement puis mesurez la longueur en
                millimètres. <strong>Exemple : 60 mm = Taille 60.</strong>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-[10px] uppercase tracking-wider text-gray-500">
                    <th className="py-2">Taille FR</th>
                    <th className="py-2">Tour de doigt</th>
                    <th className="py-2">Diamètre intérieur</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {RING_SIZES.map((row) => (
                    <tr key={row.fr}>
                      <td className="py-2 font-bold text-gray-900">Taille {row.fr}</td>
                      <td className="py-2 text-gray-700">{row.mm}</td>
                      <td className="py-2 text-gray-600">{row.dia}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {tab === "chaines" && (
            <div className="divide-y divide-gray-100">
              {CHAIN_SIZES.map((row) => (
                <div key={row.length} className="py-3 flex items-center justify-between gap-4">
                  <span className="font-bold text-gray-900">{row.length}</span>
                  <span className="text-gray-600 text-right">{row.style}</span>
                </div>
              ))}
            </div>
          )}

          {tab === "bracelets" && (
            <div className="divide-y divide-gray-100">
              {BRACELET_SIZES.map((row) => (
                <div key={row.label} className="py-3 flex items-center justify-between gap-4">
                  <span className="font-bold text-gray-900">{row.label}</span>
                  <span className="text-gray-600 text-right">{row.wrist}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

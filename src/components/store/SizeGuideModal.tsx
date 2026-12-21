"use client";

import { useState } from "react";
import { X, Ruler } from "lucide-react";

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const RING_SIZES = [
  { fr: "50", mm: "50 mm", dia: "15,9 mm" },
  { fr: "52", mm: "52 mm", dia: "16,6 mm" },
  { fr: "54", mm: "54 mm", dia: "17,2 mm" },
  { fr: "56", mm: "56 mm", dia: "17,8 mm" },
  { fr: "58", mm: "58 mm", dia: "18,5 mm" },
  { fr: "60", mm: "60 mm", dia: "19,1 mm" },
  { fr: "62", mm: "62 mm", dia: "19,7 mm" },
  { fr: "64", mm: "64 mm", dia: "20,4 mm" },
  { fr: "66", mm: "66 mm", dia: "21,0 mm" },
];

export function SizeGuideModal({ open, onClose }: SizeGuideModalProps) {
  const [tab, setTab] = useState<"bague" | "autres">("bague");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div className="relative bg-white border border-gray-200 rounded-xl shadow-2xl max-w-xl w-full max-h-[88vh] flex flex-col z-10 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
            <h3 className="font-serif-title text-lg font-bold text-gray-900">
              Trouver ma taille en deux minutes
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
          <div className="grid grid-cols-2 bg-[#f1f2f4] rounded-lg p-1 text-xs font-medium">
            {[
              { id: "bague" as const, label: "Bague" },
              { id: "autres" as const, label: "Gourmette, Chaîne & Reins" },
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
          {tab === "bague" && (
            <>
              <ol className="list-decimal list-inside space-y-1 bg-[#faf8f5] border border-[#e8d6ad] rounded-lg p-3.5 text-gray-700 leading-relaxed">
                <li>Enroulez une bande de papier autour du doigt, sans serrer.</li>
                <li>Marquez l&rsquo;endroit où elle se rejoint, puis mesurez en millimètres.</li>
                <li>
                  Cherchez la mesure dans le tableau. Entre deux tailles, prenez la plus grande.
                </li>
              </ol>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-[10px] uppercase tracking-wider text-gray-500">
                    <th className="py-2">Taille</th>
                    <th className="py-2">Tour de doigt</th>
                    <th className="py-2">Diamètre intérieur</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {RING_SIZES.map((row) => (
                    <tr key={row.fr}>
                      <td className="py-2 font-bold text-gray-900">{row.fr}</td>
                      <td className="py-2 text-gray-700">{row.mm}</td>
                      <td className="py-2 text-gray-600">{row.dia}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <p className="text-gray-600 leading-relaxed">
                <strong className="text-gray-900">Conseil :</strong> Mesurez le soir, quand le doigt
                est un peu plus fort. Pour une surprise, mesurez l&rsquo;intérieur d&rsquo;une bague
                que la personne porte déjà.
              </p>
            </>
          )}

          {tab === "autres" && (
            <div className="space-y-3">
              <div className="bg-[#faf8f5] border border-gray-200 rounded-lg p-3.5">
                <p className="font-bold text-gray-900">Gourmette</p>
                <p className="text-gray-600 mt-1 leading-relaxed">
                  Mesurez le tour du poignet, puis ajoutez 1,5 à 2 cm pour qu&rsquo;elle bouge
                  librement.
                </p>
              </div>
              <div className="bg-[#faf8f5] border border-gray-200 rounded-lg p-3.5">
                <p className="font-bold text-gray-900">Chaîne</p>
                <p className="text-gray-600 mt-1 leading-relaxed">
                  Posez une ficelle autour du cou à la hauteur voulue, puis mesurez-la.
                </p>
              </div>
              <div className="bg-[#faf8f5] border border-gray-200 rounded-lg p-3.5">
                <p className="font-bold text-gray-900">Chaîne de reins</p>
                <p className="text-gray-600 mt-1 leading-relaxed">
                  Mesurez à l&rsquo;endroit exact où vous la porterez, debout et sans serrer.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

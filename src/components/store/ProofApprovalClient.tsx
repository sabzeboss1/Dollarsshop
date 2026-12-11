"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Edit3, AlertCircle } from "lucide-react";

interface ProofProps {
  token: string;
  targetReference: string;
  version: number;
  mockupUrl: string;
  atelierNote: string | null;
  status: string;
  clientComment: string | null;
}

export function ProofApprovalClient({
  token,
  targetReference,
  version,
  mockupUrl,
  atelierNote,
  status,
  clientComment,
}: ProofProps) {
  const router = useRouter();
  const [comment, setComment] = useState(clientComment || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(
    status !== "EN_ATTENTE" ? status : null
  );

  const submitDecision = async (decision: "APPROUVE" | "MODIFICATION_DEMANDEE") => {
    setError(null);
    if (decision === "MODIFICATION_DEMANDEE" && comment.trim().length < 4) {
      setError("Décrivez brièvement la correction souhaitée avant d'envoyer.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/proof/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, clientComment: comment.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'envoi.");
        return;
      }
      setDone(decision);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="bg-[#141414] text-white p-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d7aa52]">
          VALIDATION EN LIGNE • BON À GRAVER (V{version})
        </p>
        <h1 className="font-serif-title text-2xl font-bold mt-1">
          Maquette dossier {targetReference}
        </h1>
        <p className="text-xs text-neutral-300 mt-1">
          Vérifiez attentivement l&apos;orthographe, l&apos;emblème et la disposition avant lancement en gravure laser.
        </p>
      </div>

      <div className="p-5 sm:p-7 space-y-5">
        <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-3 flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mockupUrl}
            alt={`Bon à Graver ${targetReference}`}
            className="max-h-[420px] w-auto object-contain rounded-lg"
          />
        </div>

        {atelierNote && (
          <div className="bg-[#faf8f5] border border-[#e8d6ad] rounded-xl p-4 text-xs text-gray-800">
            <strong className="text-gray-900">Note du maître graveur :</strong> {atelierNote}
          </div>
        )}

        {done === "APPROUVE" ? (
          <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="font-bold text-sm text-emerald-900">
              Bon à Graver approuvé !
            </p>
            <p className="text-xs text-emerald-800">
              Votre pièce est passée en fabrication atelier. Vous recevrez un SMS dès son expédition.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {done === "MODIFICATION_DEMANDEE" && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                Votre demande de modification a été transmise à l&apos;atelier. Une nouvelle version
                vous sera envoyée par SMS.
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <label className="block">
              <span className="text-xs font-semibold text-gray-800">
                Commentaire ou correction souhaitée (obligatoire uniquement si modification)
              </span>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ex. Agrandir légèrement les initiales, corriger la date..."
                className="mt-1.5 w-full text-xs p-3 border border-gray-300 rounded-xl focus:outline-none focus:border-black"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => submitDecision("APPROUVE")}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-bold px-5 py-3 rounded-xl cursor-pointer transition"
              >
                <CheckCircle2 className="w-4 h-4 text-[#d7aa52]" />
                <span>J&apos;approuve — Lancer la gravure</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => submitDecision("MODIFICATION_DEMANDEE")}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 border border-gray-300 hover:border-black bg-white text-gray-900 text-xs font-semibold px-5 py-3 rounded-xl cursor-pointer transition"
              >
                <Edit3 className="w-4 h-4" />
                <span>Demander une modification</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Printer, Smartphone, FileCheck } from "lucide-react";
import { formatXaf } from "@/lib/utils";

interface QuoteLine {
  description: string;
  quantity: number;
  unitPriceXaf: number;
}

interface ClientQuotePortalProps {
  reference: string;
  companyName: string;
  contactName: string;
  corporateCategory: string;
  quoteLines: QuoteLine[];
  setupFeeXaf: number;
  discountPercent: number;
  quotedTotalXaf: number;
  depositPercent: number;
  depositPaidXaf: number;
  validityDays: number;
  approvedByClientAt: string | null;
  approvedByClientName: string | null;
}

export function ClientQuotePortal(props: ClientQuotePortalProps) {
  const router = useRouter();
  const [signerName, setSignerName] = useState(props.contactName);
  const [busy, setBusy] = useState(false);
  const [approvedName, setApprovedName] = useState(props.approvedByClientName);

  const requiredDeposit = Math.round(props.quotedTotalXaf * ((props.depositPercent || 50) / 100));
  const remaining = Math.max(0, props.quotedTotalXaf - props.depositPaidXaf);

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch(`/api/devis/${encodeURIComponent(props.reference)}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signerName }),
      });
      if (res.ok) {
        setApprovedName(signerName);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="bg-[#141414] text-white p-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d7aa52]">
            FACTURE PROFORMA B2B • DB INDUSTRIE
          </p>
          <h1 className="font-serif-title text-2xl font-bold mt-1">
            Devis {props.reference} — {props.companyName}
          </h1>
          <p className="text-xs text-neutral-300 mt-0.5">
            À l&apos;attention de {props.contactName} • Validité : {props.validityDays} jours
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="print:hidden inline-flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5 text-[#d7aa52]" />
          <span>Imprimer / PDF</span>
        </button>
      </div>

      <div className="p-6 space-y-6">
        {props.quoteLines.length === 0 ? (
          <p className="text-sm text-gray-600">
            Votre dossier est actuellement en cours de chiffrage par nos équipes commerciales. Vous
            recevrez un SMS dès que le devis proforma sera disponible.
          </p>
        ) : (
          <>
            <div className="border border-gray-200 rounded-xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#faf8f5] border-b border-gray-200 text-gray-600">
                  <tr>
                    <th className="text-left px-4 py-3">Désignation</th>
                    <th className="text-right px-3 py-3">Qté</th>
                    <th className="text-right px-3 py-3">P.U.</th>
                    <th className="text-right px-4 py-3">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {props.quoteLines.map((l, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 font-medium text-gray-900">{l.description}</td>
                      <td className="px-3 py-3 text-right font-mono">{l.quantity}</td>
                      <td className="px-3 py-3 text-right font-mono">{formatXaf(l.unitPriceXaf)}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold">
                        {formatXaf(l.quantity * l.unitPriceXaf)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-4 space-y-1.5 text-xs">
              {props.setupFeeXaf > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Frais de matrice / poinçon</span>
                  <span className="font-mono font-semibold">{formatXaf(props.setupFeeXaf)}</span>
                </div>
              )}
              {props.discountPercent > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Remise volume</span>
                  <span className="font-mono font-semibold">-{props.discountPercent}%</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-gray-200 text-sm font-bold text-gray-900">
                <span>Total Net Proforma</span>
                <span className="text-[#b58b38] font-mono">{formatXaf(props.quotedTotalXaf)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-gray-600">
                <span>Acompte requis ({props.depositPercent}%)</span>
                <span className="font-semibold">{formatXaf(requiredDeposit)}</span>
              </div>
              {props.depositPaidXaf > 0 && (
                <div className="flex justify-between text-[11px] text-emerald-700 font-semibold">
                  <span>Déjà versé</span>
                  <span>{formatXaf(props.depositPaidXaf)}</span>
                </div>
              )}
            </div>

            {/* Digital Approval + Online Payment CTA */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:hidden">
              {approvedName ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Bon pour accord signé</p>
                    <p>Validé numériquement par {approvedName}.</p>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleApprove}
                  className="p-4 rounded-xl bg-[#faf8f5] border border-gray-200 space-y-2.5 text-xs"
                >
                  <p className="font-bold text-gray-900 flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-[#b58b38]" />
                    <span>Valider le Bon pour accord</span>
                  </p>
                  <input
                    type="text"
                    required
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    placeholder="Nom du signataire"
                    className="w-full bg-white px-3 py-2 border border-gray-300 rounded-lg"
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full bg-black hover:bg-neutral-800 text-white font-semibold py-2.5 rounded-lg cursor-pointer"
                  >
                    {busy ? "Validation..." : "Signer « Bon pour accord »"}
                  </button>
                </form>
              )}

              {remaining > 0 && (
                <div className="p-4 rounded-xl bg-[#141414] text-white flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#d7aa52]">
                      RÈGLEMENT ACOMPTE / SOLDE
                    </p>
                    <p className="text-xs text-neutral-300 mt-1">
                      Réglez par Orange Money, MTN MoMo ou déposez votre justificatif de virement bancaire.
                    </p>
                  </div>
                  <Link
                    href={`/payer/${encodeURIComponent(props.reference)}`}
                    className="inline-flex items-center justify-center gap-2 bg-[#c59a3f] hover:bg-[#b58b38] text-black text-xs font-bold px-4 py-2.5 rounded-lg transition"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>Payer en ligne ({formatXaf(props.depositPaidXaf === 0 ? requiredDeposit : remaining)})</span>
                  </Link>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

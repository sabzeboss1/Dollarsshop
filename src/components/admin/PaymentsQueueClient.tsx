"use client";

import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, ExternalLink, Clock, RefreshCw } from "lucide-react";
import { formatXaf } from "@/lib/utils";

export interface AdminPaymentRow {
  id: string;
  reference: string;
  targetReference: string;
  method: string;
  type: string;
  status: string;
  amountXaf: number;
  transactionRef: string | null;
  proofUrl: string | null;
  payerPhone: string | null;
  rejectionReason: string | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  createdAt: string;
}

export function PaymentsQueueClient({ payments }: { payments: AdminPaymentRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"ALL" | "EN_VERIFICATION" | "VALIDE" | "REJETE">(
    "EN_VERIFICATION"
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectDraft, setRejectDraft] = useState<Record<string, string>>({});
  const [expireNotice, setExpireNotice] = useState<string | null>(null);

  const filtered = payments.filter((p) => (filter === "ALL" ? true : p.status === filter));

  const handleDecision = async (id: string, decision: "VALIDE" | "REJETE") => {
    setBusyId(id);
    try {
      await fetch(`/api/admin/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          rejectionReason: decision === "REJETE" ? rejectDraft[id] || "" : undefined,
        }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleRunExpiry = async () => {
    setBusyId("__expire__");
    setExpireNotice(null);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "EXPIRE_OVERDUE" }),
      });
      const data = await res.json();
      if (res.ok) {
        setExpireNotice(
          `${data.expiredCount} commande(s) expirée(s) annulée(s) et remise(s) en stock.`
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const bulk = useBulkSelect(
    "payments",
    filtered.map((p) => p.id),
    "paiement"
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            {
              key: "EN_VERIFICATION" as const,
              label: `À vérifier (${payments.filter((p) => p.status === "EN_VERIFICATION").length})`,
            },
            {
              key: "VALIDE" as const,
              label: `Validés (${payments.filter((p) => p.status === "VALIDE").length})`,
            },
            {
              key: "REJETE" as const,
              label: `Rejetés (${payments.filter((p) => p.status === "REJETE").length})`,
            },
            { key: "ALL" as const, label: `Tous (${payments.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`text-xs font-medium px-3.5 py-2 rounded-lg border cursor-pointer transition ${
                filter === tab.key
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-200 hover:border-black"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={busyId === "__expire__"}
          onClick={handleRunExpiry}
          className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black bg-white text-gray-800 text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Purger commandes non payées expirées</span>
        </button>
      </div>

      {expireNotice && (
        <div className="p-3 rounded-lg bg-[#faf8f5] border border-[#e8d6ad] text-xs font-medium text-gray-800">
          {expireNotice}
        </div>
      )}

      <BulkDeleteBar
        totalCount={filtered.length}
        selectedCount={bulk.selectedIds.length}
        allSelected={bulk.allSelected}
        busy={bulk.busy}
        onToggleAll={bulk.toggleAll}
        onClear={bulk.clear}
        onDelete={bulk.deleteSelected}
        feedback={bulk.feedback}
        itemLabel="paiement"
      />

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
          Aucun paiement dans cette vue.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <div
              key={p.id}
              className={`bg-white border rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 ${
                bulk.isSelected(p.id) ? "border-black bg-[#fcf6e8]/40" : "border-gray-200"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="checkbox"
                    checked={bulk.isSelected(p.id)}
                    onChange={() => bulk.toggleOne(p.id)}
                    aria-label={`Sélectionner le paiement ${p.targetReference}`}
                    className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer"
                  />
                  <span className="font-mono text-xs font-bold bg-[#141414] text-[#d7aa52] px-2.5 py-0.5 rounded">
                    {p.targetReference}
                  </span>
                  <span className="font-mono text-[11px] text-gray-500">{p.reference}</span>
                  <span className="bg-[#fcf6e8] border border-[#e8d6ad] text-[#9b7424] text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                    {p.method.replace("_MANUEL", "")} • {p.type}
                  </span>
                  <span className="font-bold text-sm text-gray-900">{formatXaf(p.amountXaf)}</span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                  {p.transactionRef && (
                    <span>
                      ID Transaction :{" "}
                      <strong className="font-mono text-gray-900">{p.transactionRef}</strong>
                    </span>
                  )}
                  {p.payerPhone && <span>Tél. payeur : {p.payerPhone}</span>}
                  <span>Reçu le {new Date(p.createdAt).toLocaleString("fr-FR")}</span>
                </div>

                {p.proofUrl && (
                  <a
                    href={p.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b58b38] hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Voir la capture / reçu importé</span>
                  </a>
                )}

                {p.verifiedBy && (
                  <p className="text-[11px] text-gray-500">
                    Traité par {p.verifiedBy}
                    {p.rejectionReason ? ` — Motif : ${p.rejectionReason}` : ""}
                  </p>
                )}
              </div>

              {p.status === "EN_VERIFICATION" ? (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                  <input
                    type="text"
                    value={rejectDraft[p.id] ?? ""}
                    onChange={(e) =>
                      setRejectDraft((prev) => ({ ...prev, [p.id]: e.target.value }))
                    }
                    placeholder="Motif si rejet..."
                    className="text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                  />
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => handleDecision(p.id, "VALIDE")}
                    className="inline-flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Valider</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => handleDecision(p.id, "REJETE")}
                    className="inline-flex items-center justify-center gap-1.5 border border-red-300 hover:bg-red-50 text-red-700 text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Rejeter</span>
                  </button>
                </div>
              ) : (
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase px-3 py-1.5 rounded-lg self-start lg:self-center ${
                    p.status === "VALIDE"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : p.status === "REJETE"
                      ? "bg-red-50 text-red-700 border border-red-200"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{p.status}</span>
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

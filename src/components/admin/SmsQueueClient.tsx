"use client";

import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, CheckCircle2, Copy, Check, Bell } from "lucide-react";

export interface AdminSmsRow {
  id: string;
  phone: string;
  body: string;
  category: string;
  targetReference: string | null;
  status: string;
  provider: string;
  sentAt: string | null;
  createdAt: string;
}

export interface StockAlertDemandRow {
  productId: string;
  productName: string;
  stockQty: number;
  waitingCount: number;
}

export function SmsQueueClient({
  messages,
  stockDemand,
}: {
  messages: AdminSmsRow[];
  stockDemand: StockAlertDemandRow[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<"EN_ATTENTE" | "ENVOYE" | "ALL">("EN_ATTENTE");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = messages.filter((m) => (filter === "ALL" ? true : m.status === filter));

  const markSent = async (id: string) => {
    setBusyId(id);
    try {
      await fetch("/api/admin/sms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "ENVOYE" }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const copyBody = async (m: AdminSmsRow) => {
    try {
      await navigator.clipboard.writeText(m.body);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  const bulk = useBulkSelect(
    "smsMessages",
    filtered.map((m) => m.id),
    "SMS"
  );

  return (
    <div className="space-y-6">
      {/* Stock Alert Demand Summary */}
      {stockDemand.length > 0 && (
        <div className="bg-[#faf8f5] border border-[#e8d6ad] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#b58b38]" />
            <h2 className="font-serif-title text-base font-bold text-gray-900">
              Clients en attente de réassort SMS ({stockDemand.reduce((s, d) => s + d.waitingCount, 0)})
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {stockDemand.map((d) => (
              <div
                key={d.productId}
                className="bg-white border border-gray-200 rounded-lg p-3 flex items-center justify-between gap-2"
              >
                <span className="font-semibold text-gray-900 truncate">{d.productName}</span>
                <span className="bg-black text-[#d7aa52] text-[10px] font-bold px-2 py-0.5 rounded shrink-0">
                  {d.waitingCount} inscrit(s)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            key: "EN_ATTENTE" as const,
            label: `À envoyer (${messages.filter((m) => m.status === "EN_ATTENTE").length})`,
          },
          {
            key: "ENVOYE" as const,
            label: `Envoyés (${messages.filter((m) => m.status === "ENVOYE").length})`,
          },
          { key: "ALL" as const, label: `Tous (${messages.length})` },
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

      <BulkDeleteBar
        totalCount={filtered.length}
        selectedCount={bulk.selectedIds.length}
        allSelected={bulk.allSelected}
        busy={bulk.busy}
        onToggleAll={bulk.toggleAll}
        onClear={bulk.clear}
        onDelete={bulk.deleteSelected}
        feedback={bulk.feedback}
        itemLabel="SMS"
      />

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
          Aucun SMS dans cette file.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <div
              key={m.id}
              className={`bg-white border rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 ${
                bulk.isSelected(m.id) ? "border-black bg-[#fcf6e8]/40" : "border-gray-200"
              }`}
            >
              <input
                type="checkbox"
                checked={bulk.isSelected(m.id)}
                onChange={() => bulk.toggleOne(m.id)}
                aria-label={`Sélectionner le SMS pour ${m.phone}`}
                className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer shrink-0"
              />
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-gray-900">{m.phone}</span>
                  <span className="bg-[#fcf6e8] border border-[#e8d6ad] text-[#9b7424] text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                    {m.category}
                  </span>
                  {m.targetReference && (
                    <span className="font-mono text-[11px] text-gray-500">{m.targetReference}</span>
                  )}
                  <span className="text-[11px] text-gray-400">
                    {new Date(m.createdAt).toLocaleString("fr-FR")}
                  </span>
                </div>
                <p className="text-xs text-gray-700 bg-[#faf8f5] border border-gray-200/80 rounded-lg p-3 leading-relaxed">
                  {m.body}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={`sms:${m.phone}?body=${encodeURIComponent(m.body)}`}
                  className="inline-flex items-center gap-1.5 bg-[#141414] hover:bg-black text-[#d7aa52] text-xs font-semibold px-3.5 py-2 rounded-lg transition"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Ouvrir SMS</span>
                </a>
                <button
                  type="button"
                  onClick={() => copyBody(m)}
                  className="inline-flex items-center gap-1 border border-gray-300 hover:border-black bg-white text-gray-800 text-xs font-medium px-3 py-2 rounded-lg cursor-pointer"
                >
                  {copiedId === m.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copier</span>
                </button>
                {m.status === "EN_ATTENTE" ? (
                  <button
                    type="button"
                    disabled={busyId === m.id}
                    onClick={() => markSent(m.id)}
                    className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Marquer envoyé</span>
                  </button>
                ) : (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg">
                    Envoyé
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

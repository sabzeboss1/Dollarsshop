"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MessageCircle, Trash2, CheckCircle2, ExternalLink } from "lucide-react";
import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

export interface AdminContactMessageRow {
  id: string;
  subject: string;
  name: string;
  whatsapp: string;
  city: string | null;
  message: string;
  photoUrl: string | null;
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

const STATUS_OPTIONS = [
  { value: "NOUVEAU", label: "Nouveau" },
  { value: "LU", label: "Lu" },
  { value: "TRAITE", label: "Traité" },
];

export function ContactMessagesClient({ messages }: { messages: AdminContactMessageRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"ALL" | "NOUVEAU" | "PROPOSER_METIER" | "TRAITE">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>(
    Object.fromEntries(messages.map((m) => [m.id, m.adminNotes || ""]))
  );

  const filtered = messages.filter((m) => {
    if (filter === "NOUVEAU") return m.status === "NOUVEAU";
    if (filter === "TRAITE") return m.status === "TRAITE";
    if (filter === "PROPOSER_METIER") return m.subject === "PROPOSER_METIER";
    return true;
  });

  const bulk = useBulkSelect(
    "contactMessages",
    filtered.map((m) => m.id),
    "message"
  );

  const patchMessage = async (id: string, payload: Record<string, unknown>) => {
    setBusyId(id);
    try {
      await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const deleteOne = async (row: AdminContactMessageRow) => {
    if (!confirm(`Supprimer le message de ${row.name} ?`)) return;
    setBusyId(row.id);
    try {
      await fetch(`/api/admin/messages/${row.id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ALL" as const, label: `Tous (${messages.length})` },
          {
            key: "NOUVEAU" as const,
            label: `Nouveaux (${messages.filter((m) => m.status === "NOUVEAU").length})`,
          },
          {
            key: "PROPOSER_METIER" as const,
            label: `Propositions métier (${
              messages.filter((m) => m.subject === "PROPOSER_METIER").length
            })`,
          },
          {
            key: "TRAITE" as const,
            label: `Traités (${messages.filter((m) => m.status === "TRAITE").length})`,
          },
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
        itemLabel="message"
      />

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
          Aucun message dans cette vue.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => {
            const cleanPhone = m.whatsapp.replace(/[^\d]/g, "");
            const waPhone = cleanPhone.startsWith("237")
              ? cleanPhone
              : cleanPhone.length === 9
              ? `237${cleanPhone}`
              : cleanPhone;

            return (
              <div
                key={m.id}
                className={`bg-white border rounded-xl p-5 space-y-3 ${
                  bulk.isSelected(m.id) ? "border-black bg-[#fcf6e8]/40" : "border-gray-200"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="checkbox"
                        checked={bulk.isSelected(m.id)}
                        onChange={() => bulk.toggleOne(m.id)}
                        aria-label={`Sélectionner le message de ${m.name}`}
                        className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer"
                      />
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          m.subject === "PROPOSER_METIER"
                            ? "bg-[#141414] text-[#d7aa52]"
                            : "bg-[#faf8f5] border border-gray-200 text-gray-700"
                        }`}
                      >
                        {m.subject === "PROPOSER_METIER" ? "Proposition métier" : "Contact"}
                      </span>
                      <span className="text-sm font-bold text-gray-900">{m.name}</span>
                      <span className="text-xs text-gray-600 font-mono">• {m.whatsapp}</span>
                      {m.city && <span className="text-xs text-gray-500">({m.city})</span>}
                      <span className="text-[11px] text-gray-400">
                        • {new Date(m.createdAt).toLocaleString("fr-FR")}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-gray-800 whitespace-pre-wrap leading-relaxed bg-[#faf8f5] border border-gray-200/80 rounded-lg p-3">
                      {m.message}
                    </p>

                    {m.photoUrl && (
                      <div className="flex items-center gap-3 pt-1">
                        <a
                          href={m.photoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-16 h-16 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0 block"
                        >
                          <Image
                            src={m.photoUrl}
                            alt="Photo jointe"
                            width={64}
                            height={64}
                            className="w-full h-full object-cover"
                          />
                        </a>
                        <a
                          href={m.photoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#b58b38] hover:underline"
                        >
                          <span>Ouvrir la photo jointe</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 shrink-0 w-full lg:w-64">
                    <div className="flex items-center gap-2">
                      <select
                        value={m.status}
                        disabled={busyId === m.id}
                        onChange={(e) => patchMessage(m.id, { status: e.target.value })}
                        className="flex-1 text-xs font-semibold px-3 py-2 border border-gray-300 rounded-lg bg-white"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => deleteOne(m)}
                        title="Supprimer"
                        className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {waPhone.length >= 8 && (
                      <a
                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                          `Bonjour ${m.name}, merci pour votre message chez Dollars Bijoux !`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-3 py-2 rounded-lg transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#d7aa52]" />
                        <span>Répondre sur WhatsApp</span>
                      </a>
                    )}

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={notesDraft[m.id] ?? ""}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({ ...prev, [m.id]: e.target.value }))
                        }
                        placeholder="Note interne..."
                        className="flex-1 text-xs px-2.5 py-1.5 border border-gray-200 rounded-lg"
                      />
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() =>
                          patchMessage(m.id, { adminNotes: notesDraft[m.id] ?? "" })
                        }
                        title="Enregistrer la note"
                        className="px-2.5 py-1.5 rounded-lg border border-gray-300 hover:border-black text-xs font-semibold text-gray-800 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

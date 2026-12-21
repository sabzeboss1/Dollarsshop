"use client";

import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Save,
  Printer,
  FileSpreadsheet,
  Plus,
  Trash2,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";
import { formatXaf } from "@/lib/utils";

const QUOTE_STATUSES = [
  { value: "NOUVEAU", label: "Nouveau dossier" },
  { value: "EN_ETUDE", label: "En étude atelier" },
  { value: "ECHANTILLON_EN_COURS", label: "Échantillon en fabrication" },
  { value: "ECHANTILLON_LIVRE", label: "Échantillon remis au client" },
  { value: "DEVIS_ENVOYE", label: "Devis / Proforma envoyé" },
  { value: "VALIDE", label: "Validé (Production)" },
  { value: "REFUSE", label: "Clos / Non retenu" },
];

export interface QuoteLineItem {
  description: string;
  quantity: number;
  unitPriceXaf: number;
}

export interface AdminQuoteRow {
  id: string;
  reference: string;
  requestType: "ECHANTILLON" | "DEVIS" | "DEVIS_ET_ECHANTILLON";
  sampleType: string | null;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  corporateCategory: string;
  selectedItems: { name: string; quantity: number }[] | null;
  quoteLines: QuoteLineItem[] | null;
  setupFeeXaf: number;
  discountPercent: number;
  quotedTotalXaf: number;
  depositPercent: number;
  depositPaidXaf: number;
  validityDays: number;
  professionSlug: string | null;
  estimatedQty: number;
  targetDate: string | null;
  meetingSlot: string | null;
  deliveryCity: string | null;
  deliveryAddress: string | null;
  details: string;
  logoFileUrl: string | null;
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

interface ProformaDraft {
  lines: QuoteLineItem[];
  setupFeeXaf: number;
  discountPercent: number;
  depositPercent: number;
  depositPaidXaf: number;
  validityDays: number;
}

function buildInitialDraft(q: AdminQuoteRow): ProformaDraft {
  let lines: QuoteLineItem[] = [];
  if (q.quoteLines && q.quoteLines.length > 0) {
    lines = q.quoteLines.map((l) => ({ ...l }));
  } else if (q.selectedItems && q.selectedItems.length > 0) {
    lines = q.selectedItems.map((it) => ({
      description: `${it.name} — Gravure & finition DB Industrie`,
      quantity: it.quantity,
      unitPriceXaf: 0,
    }));
  } else {
    lines = [
      {
        description: `${q.corporateCategory} — Fabrication sur mesure`,
        quantity: q.estimatedQty || 20,
        unitPriceXaf: 0,
      },
    ];
  }

  return {
    lines,
    setupFeeXaf: q.setupFeeXaf || 0,
    discountPercent: q.discountPercent || 0,
    depositPercent: q.depositPercent ?? 50,
    depositPaidXaf: q.depositPaidXaf || 0,
    validityDays: q.validityDays || 30,
  };
}

function computeDraftTotals(draft: ProformaDraft) {
  const subtotal = draft.lines.reduce(
    (sum, l) => sum + (Number(l.quantity) || 0) * (Number(l.unitPriceXaf) || 0),
    0
  );
  const discountAmount = Math.round(subtotal * ((Number(draft.discountPercent) || 0) / 100));
  const totalNet = Math.max(0, subtotal - discountAmount + (Number(draft.setupFeeXaf) || 0));
  const requiredDeposit = Math.round(totalNet * ((Number(draft.depositPercent) || 0) / 100));
  const remainingBalance = Math.max(0, totalNet - (Number(draft.depositPaidXaf) || 0));
  return { subtotal, discountAmount, totalNet, requiredDeposit, remainingBalance };
}

export function QuotesTableClient({ quotes }: { quotes: AdminQuoteRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"ALL" | "ECHANTILLON" | "DEVIS">("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [openEditorId, setOpenEditorId] = useState<string | null>(null);
  const [savedToastId, setSavedToastId] = useState<string | null>(null);

  const [notesDraft, setNotesDraft] = useState<Record<string, string>>(
    Object.fromEntries(quotes.map((q) => [q.id, q.adminNotes || ""]))
  );
  const [proformaDrafts, setProformaDrafts] = useState<Record<string, ProformaDraft>>(
    Object.fromEntries(quotes.map((q) => [q.id, buildInitialDraft(q)]))
  );

  const filtered = quotes.filter((q) => {
    if (filter === "ALL") return true;
    if (filter === "ECHANTILLON") {
      return q.requestType === "ECHANTILLON" || q.requestType === "DEVIS_ET_ECHANTILLON";
    }
    return q.requestType === "DEVIS" || q.requestType === "DEVIS_ET_ECHANTILLON";
  });

  const bulk = useBulkSelect(
    "quotes",
    filtered.map((q) => q.id),
    "devis"
  );

  const handleStatusChange = async (id: string, status: string) => {
    setUpdatingId(id);
    try {
      await fetch(`/api/admin/quotes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      router.refresh();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveNotes = async (id: string) => {
    setUpdatingId(id);
    try {
      await fetch(`/api/admin/quotes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminNotes: notesDraft[id] || "" }),
      });
      router.refresh();
    } finally {
      setUpdatingId(null);
    }
  };

  const updateDraft = (quoteId: string, updater: (prev: ProformaDraft) => ProformaDraft) => {
    setProformaDrafts((prev) => ({
      ...prev,
      [quoteId]: updater(prev[quoteId]),
    }));
  };

  const handleSaveProforma = async (q: AdminQuoteRow, markSent = false) => {
    const draft = proformaDrafts[q.id];
    if (!draft) return;

    const cleanLines = draft.lines.filter((l) => l.description.trim().length > 0);
    if (cleanLines.length === 0) return;

    setUpdatingId(q.id);
    try {
      const nextStatus =
        markSent && (q.status === "NOUVEAU" || q.status === "EN_ETUDE")
          ? "DEVIS_ENVOYE"
          : undefined;

      const res = await fetch(`/api/admin/quotes/${q.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quoteLines: cleanLines,
          setupFeeXaf: Number(draft.setupFeeXaf) || 0,
          discountPercent: Number(draft.discountPercent) || 0,
          depositPercent: Number(draft.depositPercent) || 0,
          depositPaidXaf: Number(draft.depositPaidXaf) || 0,
          validityDays: Number(draft.validityDays) || 30,
          ...(nextStatus ? { status: nextStatus } : {}),
        }),
      });
      if (res.ok) {
        setSavedToastId(q.id);
        setTimeout(() => setSavedToastId(null), 3000);
        router.refresh();
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const buildWhatsappQuoteUrl = (q: AdminQuoteRow) => {
    const draft = proformaDrafts[q.id] || buildInitialDraft(q);
    const { totalNet, requiredDeposit } = computeDraftTotals(draft);
    const cleanPhone = q.phone.replace(/\D/g, "");
    const linesSummary = draft.lines
      .map(
        (l) =>
          `- ${l.description} : ${l.quantity} pcs x ${formatXaf(l.unitPriceXaf)}`
      )
      .join("\n");

    const text = [
      `Bonjour ${q.contactName} (${q.companyName}),`,
      `Voici le récapitulatif de votre Devis Proforma *${q.reference}* — *Dollars Bijoux / DB Industrie* :`,
      "",
      linesSummary,
      draft.setupFeeXaf > 0 ? `- Frais de matrice / poinçon : ${formatXaf(draft.setupFeeXaf)}` : null,
      draft.discountPercent > 0 ? `- Remise commerciale : -${draft.discountPercent}%` : null,
      "",
      `*Total Net : ${formatXaf(totalNet)}*`,
      `Acompte de lancement (${draft.depositPercent}%) : *${formatXaf(requiredDeposit)}*`,
      `Validité de l'offre : ${draft.validityDays} jours.`,
      "",
      `Nous restons à votre disposition pour l'envoi du PDF signé et la validation du Bon à Tirer.`,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ALL" as const, label: `Tous les dossiers (${quotes.length})` },
          {
            key: "ECHANTILLON" as const,
            label: `Demandes d'échantillon (${
              quotes.filter((q) => q.requestType !== "DEVIS").length
            })`,
          },
          {
            key: "DEVIS" as const,
            label: `Devis de production (${
              quotes.filter((q) => q.requestType !== "ECHANTILLON").length
            })`,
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
        itemLabel="dossier"
      />

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
          Aucune demande corporate dans cette vue.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((q) => {
            const draft = proformaDrafts[q.id] || buildInitialDraft(q);
            const totals = computeDraftTotals(draft);
            const isEditorOpen = openEditorId === q.id;

            return (
              <div
                key={q.id}
                className={`bg-white border rounded-xl p-5 space-y-4 ${
                  bulk.isSelected(q.id) ? "border-black bg-[#fcf6e8]/40" : "border-gray-200"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="checkbox"
                        checked={bulk.isSelected(q.id)}
                        onChange={() => bulk.toggleOne(q.id)}
                        aria-label={`Sélectionner ${q.reference}`}
                        className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer"
                      />
                      <span className="font-mono text-xs font-bold bg-[#141414] text-[#d7aa52] px-2.5 py-0.5 rounded">
                        {q.reference}
                      </span>
                      <span className="bg-[#fcf6e8] border border-[#e8d6ad] text-[#9b7424] text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                        {q.requestType.replaceAll("_", " ")}
                      </span>
                      {q.sampleType && (
                        <span className="bg-gray-100 text-gray-700 text-[10px] font-semibold uppercase px-2 py-0.5 rounded">
                          {q.sampleType === "RDV_SIEGE"
                            ? "RDV présentation au siège"
                            : q.sampleType === "PROTOTYPE_LOGO"
                            ? "Prototype gravé logo"
                            : "Kit échantillons atelier"}
                        </span>
                      )}
                      {q.quotedTotalXaf > 0 && (
                        <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded">
                          Proforma : {formatXaf(q.quotedTotalXaf)}
                        </span>
                      )}
                      {q.depositPaidXaf > 0 && (
                        <span className="bg-black text-[#d7aa52] text-[10px] font-bold px-2 py-0.5 rounded">
                          Acompte reçu : {formatXaf(q.depositPaidXaf)}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-bold text-gray-900">
                      {q.companyName}{" "}
                      <span className="font-normal text-gray-600">— {q.contactName}</span>
                    </p>

                    <p className="text-xs text-gray-600">
                      {q.phone} • {q.email}
                    </p>

                    {q.selectedItems && q.selectedItems.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {q.selectedItems.map((it) => (
                          <span
                            key={it.name}
                            className="text-[11px] bg-[#faf8f5] border border-gray-200 px-2.5 py-1 rounded text-gray-800"
                          >
                            {it.name} : <strong>{it.quantity} pcs</strong>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-700 pt-1">
                        <span>
                          <strong>Gamme :</strong> {q.corporateCategory}
                        </span>
                        <span>
                          <strong>Qté cible :</strong> {q.estimatedQty} pcs
                        </span>
                      </div>
                    )}

                    {(q.targetDate || q.meetingSlot) && (
                      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-700">
                        {q.meetingSlot && (
                          <span>
                            <strong>Créneau RDV souhaité :</strong> {q.meetingSlot}
                          </span>
                        )}
                        {q.targetDate && (
                          <span>
                            <strong>Échéance :</strong> {q.targetDate}
                          </span>
                        )}
                      </div>
                    )}

                    {(q.deliveryCity || q.deliveryAddress) && (
                      <p className="text-xs text-gray-700 bg-[#faf8f5] border border-gray-200 rounded-lg px-3 py-2">
                        <strong>Remise échantillon :</strong> {q.deliveryCity}{" "}
                        {q.deliveryAddress ? `— ${q.deliveryAddress}` : ""}
                      </p>
                    )}

                    <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line pt-1">
                      {q.details}
                    </p>

                    {q.logoFileUrl && (
                      <a
                        href={q.logoFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b58b38] hover:underline pt-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Télécharger / Voir le logo client</span>
                      </a>
                    )}

                    {/* Internal commercial notes */}
                    <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={notesDraft[q.id] ?? ""}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Notes internes commercial / suivi échantillon..."
                        className="flex-1 text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                      />
                      <button
                        type="button"
                        disabled={updatingId === q.id}
                        onClick={() => handleSaveNotes(q.id)}
                        className="inline-flex items-center justify-center gap-1.5 border border-gray-300 hover:border-black text-gray-800 text-xs font-medium px-3.5 py-2 rounded-lg transition cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Enregistrer note</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:text-right space-y-2 shrink-0 min-w-[235px]">
                    <p className="text-[11px] text-gray-500">
                      Reçu le {new Date(q.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                    <select
                      disabled={updatingId === q.id}
                      value={q.status}
                      onChange={(e) => handleStatusChange(q.id, e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
                    >
                      {QUOTE_STATUSES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => setOpenEditorId(isEditorOpen ? null : q.id)}
                      className={`w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition cursor-pointer ${
                        isEditorOpen
                          ? "bg-[#141414] text-[#d7aa52] border-[#141414]"
                          : "bg-black hover:bg-neutral-800 text-white border-black"
                      }`}
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>
                        {q.quotedTotalXaf > 0 ? "Modifier le Proforma" : "Chiffrer un Proforma"}
                      </span>
                    </button>

                    <Link
                      href={`/admin/devis/${q.id}/imprimer`}
                      className="w-full inline-flex items-center justify-center gap-1.5 border border-gray-300 hover:border-black bg-[#faf8f5] text-gray-900 text-xs font-medium px-3 py-2 rounded-lg transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>
                        {q.quotedTotalXaf > 0 ? "Imprimer Proforma A4" : "Fiche dossier / PDF"}
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Expandable Proforma Editor */}
                {isEditorOpen && (
                  <div className="border-t border-gray-200 pt-4 mt-2 bg-[#faf8f5] -mx-5 -mb-5 p-5 rounded-b-xl space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b58b38]">
                          ÉDITEUR DE FACTURE PROFORMA B2B
                        </p>
                        <h3 className="font-serif-title text-base font-bold text-gray-900">
                          Chiffrage officiel — {q.companyName} ({q.reference})
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft(q.id, (prev) => ({
                            ...prev,
                            lines: [
                              ...prev.lines,
                              { description: "", quantity: 20, unitPriceXaf: 0 },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 bg-white border border-gray-300 hover:border-black text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Ajouter une ligne</span>
                      </button>
                    </div>

                    {/* Lines table */}
                    <div className="space-y-2">
                      <div className="hidden sm:grid sm:grid-cols-12 gap-2 text-[10px] font-bold uppercase tracking-wider text-gray-500 px-1">
                        <div className="col-span-6">Désignation &amp; finition atelier</div>
                        <div className="col-span-2">Quantité</div>
                        <div className="col-span-3">Prix unitaire (FCFA)</div>
                        <div className="col-span-1 text-right">Action</div>
                      </div>

                      {draft.lines.map((line, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-white p-2.5 rounded-lg border border-gray-200 items-center"
                        >
                          <div className="sm:col-span-6">
                            <input
                              type="text"
                              value={line.description}
                              onChange={(e) =>
                                updateDraft(q.id, (prev) => ({
                                  ...prev,
                                  lines: prev.lines.map((l, i) =>
                                    i === idx ? { ...l, description: e.target.value } : l
                                  ),
                                }))
                              }
                              placeholder="Ex: Pin's laiton doré 18K avec logo gravé laser + écrin"
                              className="w-full text-xs px-2.5 py-1.5 border border-gray-200 rounded focus:outline-none focus:border-black"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <input
                              type="number"
                              min={1}
                              value={line.quantity}
                              onChange={(e) =>
                                updateDraft(q.id, (prev) => ({
                                  ...prev,
                                  lines: prev.lines.map((l, i) =>
                                    i === idx
                                      ? { ...l, quantity: Math.max(1, Number(e.target.value) || 1) }
                                      : l
                                  ),
                                }))
                              }
                              className="w-full text-xs px-2.5 py-1.5 border border-gray-200 rounded focus:outline-none focus:border-black"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <input
                              type="number"
                              min={0}
                              step={500}
                              value={line.unitPriceXaf}
                              onChange={(e) =>
                                updateDraft(q.id, (prev) => ({
                                  ...prev,
                                  lines: prev.lines.map((l, i) =>
                                    i === idx
                                      ? {
                                          ...l,
                                          unitPriceXaf: Math.max(0, Number(e.target.value) || 0),
                                        }
                                      : l
                                  ),
                                }))
                              }
                              className="w-full text-xs px-2.5 py-1.5 border border-gray-200 rounded focus:outline-none focus:border-black"
                            />
                          </div>
                          <div className="sm:col-span-1 flex items-center justify-between sm:justify-end">
                            <span className="sm:hidden text-[11px] font-semibold text-gray-600">
                              Sous-total : {formatXaf(line.quantity * line.unitPriceXaf)}
                            </span>
                            {draft.lines.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft(q.id, (prev) => ({
                                    ...prev,
                                    lines: prev.lines.filter((_, i) => i !== idx),
                                  }))
                                }
                                className="p-1.5 text-gray-400 hover:text-red-600 cursor-pointer"
                                title="Supprimer la ligne"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Financial parameters */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <label className="block">
                        <span className="text-[10px] font-bold uppercase text-gray-500">
                          Frais matrice / poinçon (FCFA)
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={draft.setupFeeXaf}
                          onChange={(e) =>
                            updateDraft(q.id, (prev) => ({
                              ...prev,
                              setupFeeXaf: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="mt-1 w-full bg-white text-xs px-2.5 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[10px] font-bold uppercase text-gray-500">
                          Remise volume (%)
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={90}
                          value={draft.discountPercent}
                          onChange={(e) =>
                            updateDraft(q.id, (prev) => ({
                              ...prev,
                              discountPercent: Math.min(90, Math.max(0, Number(e.target.value) || 0)),
                            }))
                          }
                          className="mt-1 w-full bg-white text-xs px-2.5 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[10px] font-bold uppercase text-gray-500">
                          Acompte exigé (%)
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={draft.depositPercent}
                          onChange={(e) =>
                            updateDraft(q.id, (prev) => ({
                              ...prev,
                              depositPercent: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                            }))
                          }
                          className="mt-1 w-full bg-white text-xs px-2.5 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                        />
                      </label>

                      <label className="block">
                        <span className="text-[10px] font-bold uppercase text-emerald-700">
                          Acompte encaissé (FCFA)
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={5000}
                          value={draft.depositPaidXaf}
                          onChange={(e) =>
                            updateDraft(q.id, (prev) => ({
                              ...prev,
                              depositPaidXaf: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="mt-1 w-full bg-white text-xs px-2.5 py-2 border border-emerald-300 rounded-lg focus:outline-none focus:border-black"
                        />
                      </label>

                      <label className="block col-span-2 sm:col-span-1">
                        <span className="text-[10px] font-bold uppercase text-gray-500">
                          Validité (jours)
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={365}
                          value={draft.validityDays}
                          onChange={(e) =>
                            updateDraft(q.id, (prev) => ({
                              ...prev,
                              validityDays: Math.max(1, Number(e.target.value) || 30),
                            }))
                          }
                          className="mt-1 w-full bg-white text-xs px-2.5 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                        />
                      </label>
                    </div>

                    {/* Live summary + Actions */}
                    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs">
                        <span>
                          Sous-total : <strong>{formatXaf(totals.subtotal)}</strong>
                        </span>
                        {totals.discountAmount > 0 && (
                          <span className="text-emerald-700">
                            Remise : <strong>-{formatXaf(totals.discountAmount)}</strong>
                          </span>
                        )}
                        {draft.setupFeeXaf > 0 && (
                          <span>
                            Matrice : <strong>+{formatXaf(draft.setupFeeXaf)}</strong>
                          </span>
                        )}
                        <span className="text-gray-900 font-bold">
                          Total Proforma :{" "}
                          <span className="text-[#b58b38] text-sm">{formatXaf(totals.totalNet)}</span>
                        </span>
                        <span>
                          Acompte ({draft.depositPercent}%) :{" "}
                          <strong>{formatXaf(totals.requiredDeposit)}</strong>
                        </span>
                        <span>
                          Solde restant : <strong>{formatXaf(totals.remainingBalance)}</strong>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {savedToastId === q.id && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Enregistré
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={updatingId === q.id}
                          onClick={() => handleSaveProforma(q, true)}
                          className="inline-flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Enregistrer le Proforma</span>
                        </button>
                        <a
                          href={buildWhatsappQuoteUrl(q)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-[#141414] hover:bg-neutral-800 text-[#d7aa52] text-xs font-semibold px-3.5 py-2 rounded-lg transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp Devis</span>
                        </a>
                        <Link
                          href={`/admin/devis/${q.id}/imprimer`}
                          className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black bg-white text-gray-900 text-xs font-semibold px-3.5 py-2 rounded-lg transition"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Aperçu A4 / PDF</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  Phone,
  Printer,
  Save,
  Users,
  Copy,
  Check,
  Download,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { formatXaf } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "NOUVEAU", label: "Nouveau dossier" },
  { value: "MAQUETTE_ENVOYEE", label: "Bon à Graver envoyé" },
  { value: "BON_A_GRAVER_VALIDE", label: "Bon à Graver validé" },
  { value: "EN_GRAVURE", label: "En gravure atelier" },
  { value: "EN_LIVRAISON", label: "En livraison / Prêt" },
  { value: "LIVRE", label: "Livré" },
  { value: "ANNULE", label: "Annulé" },
];

export interface AdminRosterMember {
  id: string;
  memberName: string;
  titleOrGrade: string | null;
  sizeSpec: string;
  engravingText: string;
  phone: string | null;
  depositPaid: boolean;
  createdAt: string;
}

export interface AdminProfessionOrderRow {
  id: string;
  reference: string;
  rosterToken: string | null;
  mode: "INDIVIDUEL" | "PROMOTION";
  professionName: string;
  productName: string;
  productSku: string | null;
  basePriceXaf: number;
  agreedTotalXaf: number;
  depositPaidXaf: number;
  quantity: number;
  metalColor: string;
  sizeSpec: string;
  materialChoice: string;
  emblemChoice: string;
  titleOrGrade: string | null;
  engravingName: string | null;
  promotionYear: string | null;
  mottoOrOrderNumber: string | null;
  crestFileUrl: string | null;
  wantWhatsappProof: boolean;
  wantPhysicalSample: boolean;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  organizationOrSchool: string | null;
  deliveryCity: string;
  deliveryAddress: string;
  notes: string | null;
  status: string;
  adminNotes: string | null;
  rosterMembers: AdminRosterMember[];
  createdAt: string;
}

export function ProfessionOrdersTableClient({ orders }: { orders: AdminProfessionOrderRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"ALL" | "INDIVIDUEL" | "PROMOTION">("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [openRosterId, setOpenRosterId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [drafts, setDrafts] = useState<
    Record<string, { adminNotes: string; agreedTotalXaf: number; depositPaidXaf: number }>
  >(
    Object.fromEntries(
      orders.map((o) => [
        o.id,
        {
          adminNotes: o.adminNotes || "",
          agreedTotalXaf: o.agreedTotalXaf || o.basePriceXaf * o.quantity,
          depositPaidXaf: o.depositPaidXaf || 0,
        },
      ])
    )
  );

  const filtered = orders.filter((o) => (filter === "ALL" ? true : o.mode === filter));

  const bulk = useBulkSelect(
    "professionOrders",
    filtered.map((o) => o.id),
    "dossier métier"
  );

  const patchOrder = async (id: string, payload: Record<string, unknown>) => {
    setUpdatingId(id);
    try {
      await fetch(`/api/admin/profession-orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      router.refresh();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCopyDelegateLink = async (o: AdminProfessionOrderRow) => {
    let token = o.rosterToken;
    if (!token) {
      setUpdatingId(o.id);
      try {
        const res = await fetch(`/api/admin/profession-orders/${o.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ generateRosterToken: true }),
        });
        const data = await res.json();
        token = data.order?.rosterToken || null;
        router.refresh();
      } finally {
        setUpdatingId(null);
      }
    }
    if (token && typeof window !== "undefined") {
      await navigator.clipboard.writeText(`${window.location.origin}/promotion/${token}`);
      setCopiedId(o.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ALL" as const, label: `Tous les dossiers (${orders.length})` },
          {
            key: "INDIVIDUEL" as const,
            label: `Pièces individuelles (${orders.filter((o) => o.mode === "INDIVIDUEL").length})`,
          },
          {
            key: "PROMOTION" as const,
            label: `Promotions / Ordres (${orders.filter((o) => o.mode === "PROMOTION").length})`,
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
          Aucun dossier Corps de Métier dans cette vue.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((o) => {
            const cleanPhone = o.customerPhone.replace(/[^\d]/g, "");
            const draft = drafts[o.id] || {
              adminNotes: o.adminNotes || "",
              agreedTotalXaf: o.agreedTotalXaf || 0,
              depositPaidXaf: o.depositPaidXaf || 0,
            };
            const isRosterOpen = openRosterId === o.id;

            return (
              <div
                key={o.id}
                className={`bg-white border rounded-xl p-5 space-y-4 ${
                  bulk.isSelected(o.id) ? "border-black bg-[#fcf6e8]/40" : "border-gray-200"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="checkbox"
                        checked={bulk.isSelected(o.id)}
                        onChange={() => bulk.toggleOne(o.id)}
                        aria-label={`Sélectionner ${o.reference}`}
                        className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer"
                      />
                      <span className="font-mono text-xs font-bold bg-[#141414] text-[#d7aa52] px-2.5 py-0.5 rounded">
                        {o.reference}
                      </span>
                      <span className="bg-[#fcf6e8] border border-[#e8d6ad] text-[#9b7424] text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                        {o.professionName}
                      </span>
                      <span className="bg-gray-100 text-gray-800 text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                        {o.mode === "PROMOTION"
                          ? `Promotion (${o.rosterMembers.length}/${o.quantity} inscrits)`
                          : `Individuel (${o.quantity} pc)`}
                      </span>
                      {o.agreedTotalXaf > 0 && (
                        <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded">
                          Total : {formatXaf(o.agreedTotalXaf)}
                        </span>
                      )}
                      {o.depositPaidXaf > 0 && (
                        <span className="bg-black text-[#d7aa52] text-[10px] font-bold px-2 py-0.5 rounded">
                          Acompte : {formatXaf(o.depositPaidXaf)}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-gray-900">
                        {o.customerName}
                        {o.organizationOrSchool ? ` — ${o.organizationOrSchool}` : ""}
                      </p>
                      <span className="text-xs text-gray-500">• {o.customerPhone}</span>
                      {cleanPhone.length >= 8 && (
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                        >
                          <Phone className="w-3 h-3" />
                          <span>Envoyer Bon à Graver</span>
                        </a>
                      )}
                    </div>

                    <p className="text-xs text-gray-700">
                      <strong>Pièce :</strong> {o.quantity}x {o.productName}
                      {o.basePriceXaf > 0 ? ` (à partir de ${formatXaf(o.basePriceXaf)} / pc)` : ""}
                    </p>

                    <div className="bg-[#faf8f5] border border-gray-200/80 rounded-lg p-3 text-xs space-y-1.5">
                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <span className="bg-white border border-gray-200 px-2 py-0.5 rounded">
                          Métal : <strong>{o.metalColor}</strong>
                        </span>
                        <span className="bg-white border border-gray-200 px-2 py-0.5 rounded">
                          Matière : <strong>{o.materialChoice}</strong>
                        </span>
                        <span className="bg-white border border-gray-200 px-2 py-0.5 rounded">
                          Taille : <strong>{o.sizeSpec}</strong>
                        </span>
                        <span className="bg-[#fcf6e8] border border-[#e8d6ad] text-[#9b7424] px-2 py-0.5 rounded">
                          Emblème : <strong>{o.emblemChoice}</strong>
                        </span>
                      </div>

                      {(o.titleOrGrade || o.engravingName || o.promotionYear || o.mottoOrOrderNumber) && (
                        <p className="text-xs text-gray-900 pt-1">
                          <strong>Gravure protocolaire :</strong>{" "}
                          {[o.titleOrGrade, o.engravingName, o.promotionYear, o.mottoOrOrderNumber]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      )}
                    </div>

                    <p className="text-xs text-gray-600">
                      <strong>Remise :</strong> {o.deliveryCity} — {o.deliveryAddress}
                    </p>

                    {o.crestFileUrl && (
                      <a
                        href={o.crestFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b58b38] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Ouvrir le blason / insigne joint</span>
                      </a>
                    )}

                    {/* Financial & Notes Bar */}
                    <div className="pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                      <label className="sm:col-span-3 block">
                        <span className="text-[10px] font-bold uppercase text-gray-500">
                          Total convenu (FCFA)
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={draft.agreedTotalXaf}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [o.id]: {
                                ...draft,
                                agreedTotalXaf: Math.max(0, Number(e.target.value) || 0),
                              },
                            }))
                          }
                          className="mt-1 w-full text-xs px-2.5 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                        />
                      </label>

                      <label className="sm:col-span-3 block">
                        <span className="text-[10px] font-bold uppercase text-emerald-700">
                          Acompte encaissé (FCFA)
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={1000}
                          value={draft.depositPaidXaf}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [o.id]: {
                                ...draft,
                                depositPaidXaf: Math.max(0, Number(e.target.value) || 0),
                              },
                            }))
                          }
                          className="mt-1 w-full text-xs px-2.5 py-2 border border-emerald-300 rounded-lg focus:outline-none focus:border-black"
                        />
                      </label>

                      <label className="sm:col-span-4 block">
                        <span className="text-[10px] font-bold uppercase text-gray-500">
                          Notes atelier &amp; Bon à Graver
                        </span>
                        <input
                          type="text"
                          value={draft.adminNotes}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [o.id]: { ...draft, adminNotes: e.target.value },
                            }))
                          }
                          placeholder="Notes gravure, échéance..."
                          className="mt-1 w-full text-xs px-2.5 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black"
                        />
                      </label>

                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          disabled={updatingId === o.id}
                          onClick={() =>
                            patchOrder(o.id, {
                              agreedTotalXaf: draft.agreedTotalXaf,
                              depositPaidXaf: draft.depositPaidXaf,
                              adminNotes: draft.adminNotes,
                            })
                          }
                          className="w-full inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-3 py-2 rounded-lg transition cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Enregistrer</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions Column */}
                  <div className="lg:text-right space-y-2 shrink-0 min-w-[235px]">
                    <p className="text-[11px] text-gray-500">
                      Reçu le {new Date(o.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                    <select
                      disabled={updatingId === o.id}
                      value={o.status}
                      onChange={(e) => patchOrder(o.id, { status: e.target.value })}
                      className="w-full text-xs font-medium px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleCopyDelegateLink(o)}
                      className="w-full inline-flex items-center justify-center gap-1.5 bg-[#141414] hover:bg-neutral-800 text-[#d7aa52] text-xs font-semibold px-3 py-2 rounded-lg transition cursor-pointer"
                    >
                      {copiedId === o.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Lien promotion copié !</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copier lien délégué promotion</span>
                        </>
                      )}
                    </button>

                    {(o.mode === "PROMOTION" || o.rosterMembers.length > 0) && (
                      <button
                        type="button"
                        onClick={() => setOpenRosterId(isRosterOpen ? null : o.id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 border border-gray-300 hover:border-black bg-white text-gray-900 text-xs font-semibold px-3 py-2 rounded-lg transition cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5 text-[#b58b38]" />
                        <span>
                          Liste nominative ({o.rosterMembers.length}/{o.quantity})
                        </span>
                      </button>
                    )}

                    <Link
                      href={`/admin/dossiers-metiers/${o.id}/imprimer`}
                      className="w-full inline-flex items-center justify-center gap-1.5 border border-gray-300 hover:border-black bg-[#faf8f5] text-gray-900 text-xs font-medium px-3 py-2 rounded-lg transition"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Fiche gravure / PDF</span>
                    </Link>
                  </div>
                </div>

                {/* Expandable Roster Drawer */}
                {isRosterOpen && (
                  <div className="border-t border-gray-200 pt-4 mt-2 bg-[#faf8f5] -mx-5 -mb-5 p-5 rounded-b-xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b58b38]">
                          LISTE NOMINATIVE DES MEMBRES &amp; GRAVURES ATELIER
                        </p>
                        <p className="text-xs text-gray-600">
                          Validez les cotisations reçues et exportez le fichier CSV pour la machine de gravure laser.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {o.rosterToken && (
                          <Link
                            href={`/promotion/${o.rosterToken}`}
                            target="_blank"
                            className="inline-flex items-center gap-1.5 bg-white border border-gray-300 hover:border-black text-gray-900 text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Ouvrir portail public</span>
                          </Link>
                        )}
                        <a
                          href={`/api/admin/export/profession-roster/${o.id}`}
                          className="inline-flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Exporter CSV Gravure</span>
                        </a>
                      </div>
                    </div>

                    {o.rosterMembers.length === 0 ? (
                      <div className="bg-white border border-gray-200 rounded-lg p-6 text-center text-xs text-gray-500">
                        Aucun membre inscrit pour le moment. Copiez le lien délégué ci-dessus et envoyez-le au responsable de promotion.
                      </div>
                    ) : (
                      <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                            <tr>
                              <th className="text-left px-3 py-2 font-semibold">#</th>
                              <th className="text-left px-3 py-2 font-semibold">Membre</th>
                              <th className="text-left px-3 py-2 font-semibold">Taille</th>
                              <th className="text-left px-3 py-2 font-semibold">Gravure exacte</th>
                              <th className="text-left px-3 py-2 font-semibold">Téléphone</th>
                              <th className="text-center px-3 py-2 font-semibold">Cotisation</th>
                              <th className="text-right px-3 py-2 font-semibold">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {o.rosterMembers.map((m, idx) => (
                              <tr key={m.id}>
                                <td className="px-3 py-2 font-mono text-gray-400">{idx + 1}</td>
                                <td className="px-3 py-2 font-semibold text-gray-900">
                                  {m.titleOrGrade ? `${m.titleOrGrade} ` : ""}
                                  {m.memberName}
                                </td>
                                <td className="px-3 py-2">{m.sizeSpec}</td>
                                <td className="px-3 py-2 font-mono">{m.engravingText}</td>
                                <td className="px-3 py-2 font-mono text-gray-600">
                                  {m.phone || "—"}
                                </td>
                                <td className="px-3 py-2 text-center">
                                  <button
                                    type="button"
                                    disabled={updatingId === o.id}
                                    onClick={() =>
                                      patchOrder(o.id, { toggleMemberDepositId: m.id })
                                    }
                                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded cursor-pointer transition ${
                                      m.depositPaid
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    }`}
                                  >
                                    {m.depositPaid && <CheckCircle2 className="w-3 h-3" />}
                                    <span>{m.depositPaid ? "Réglée" : "À valider"}</span>
                                  </button>
                                </td>
                                <td className="px-3 py-2 text-right">
                                  <button
                                    type="button"
                                    disabled={updatingId === o.id}
                                    onClick={() => patchOrder(o.id, { deleteMemberId: m.id })}
                                    className="p-1 text-gray-400 hover:text-red-600 cursor-pointer"
                                    title="Retirer ce membre"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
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

"use client";

import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Phone, Printer, Truck, Save } from "lucide-react";
import { formatXaf } from "@/lib/utils";

const STATUS_OPTIONS = [
  { value: "NOUVEAU", label: "Nouveau" },
  { value: "CONFIRME", label: "Confirmé" },
  { value: "EN_PREPARATION", label: "En préparation / Gravure" },
  { value: "EN_LIVRAISON", label: "En livraison" },
  { value: "LIVRE", label: "Livré" },
  { value: "RETOURNE", label: "Retourné / Refusé (Stock +)" },
  { value: "ANNULE", label: "Annulé (Stock +)" },
];

const PAYMENT_STATUS_OPTIONS = [
  { value: "A_ENCAISSER", label: "À encaisser" },
  { value: "ACOMPTE_RECU", label: "Acompte reçu" },
  { value: "ENCAISSE_LIVREUR", label: "Encaissé livreur" },
  { value: "VERSE_CAISSE", label: "Versé en caisse" },
  { value: "REMBOURSE", label: "Remboursé" },
];

export interface AdminOrderRow {
  id: string;
  reference: string;
  source: string;
  customerName: string;
  customerPhone: string;
  deliveryCity: string;
  deliveryAddress: string;
  subtotalXaf: number;
  discountXaf: number;
  deliveryFeeXaf: number;
  totalXaf: number;
  paymentStatus: string;
  collectedMethod: string | null;
  amountPaidXaf: number;
  courierName: string | null;
  courierPhone: string | null;
  returnReason: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPriceXaf: number;
    extraFeeXaf: number;
    metalColor: string | null;
    sizeSpec: string | null;
    materialChoice: string | null;
    engravingText: string | null;
    engravingFont: string | null;
    symbolChoice: string | null;
    boxOption: string | null;
    customNotes: string | null;
  }[];
}

export function OrdersTableClient({ orders }: { orders: AdminOrderRow[] }) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [payFilter, setPayFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [logisticsDraft, setLogisticsDraft] = useState<
    Record<
      string,
      {
        courierName: string;
        collectedMethod: string;
        amountPaidXaf: number;
        returnReason: string;
      }
    >
  >(
    Object.fromEntries(
      orders.map((o) => [
        o.id,
        {
          courierName: o.courierName || "",
          collectedMethod: o.collectedMethod || "ESPECES",
          amountPaidXaf: o.amountPaidXaf || o.totalXaf,
          returnReason: o.returnReason || "",
        },
      ])
    )
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (payFilter !== "ALL" && o.paymentStatus !== payFilter) return false;
      if (
        q &&
        !o.reference.toLowerCase().includes(q) &&
        !o.customerName.toLowerCase().includes(q) &&
        !o.customerPhone.toLowerCase().includes(q) &&
        !o.deliveryCity.toLowerCase().includes(q) &&
        !(o.courierName || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, payFilter, search]);

  const patchOrder = async (id: string, payload: Record<string, unknown>) => {
    setUpdatingId(id);
    try {
      await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      router.refresh();
    } finally {
      setUpdatingId(null);
    }
  };

  const bulk = useBulkSelect(
    "orders",
    filtered.map((o) => o.id),
    "commande"
  );

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Référence, client, téléphone, ville ou livreur..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-black"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs px-3 py-2 border border-gray-200 rounded-lg bg-white"
        >
          <option value="ALL">Toutes livraisons ({orders.length})</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          value={payFilter}
          onChange={(e) => setPayFilter(e.target.value)}
          className="text-xs px-3 py-2 border border-gray-200 rounded-lg bg-white"
        >
          <option value="ALL">Tous encaissements</option>
          {PAYMENT_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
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
        itemLabel="commande"
      />

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
          Aucune commande client dans cette vue.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const cleanPhone = order.customerPhone.replace(/[^\d]/g, "");
            const draft = logisticsDraft[order.id] || {
              courierName: "",
              collectedMethod: "ESPECES",
              amountPaidXaf: order.totalXaf,
              returnReason: "",
            };

            return (
              <div
                key={order.id}
                className={`bg-white border rounded-xl p-5 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5 ${
                  bulk.isSelected(order.id) ? "border-black bg-[#fcf6e8]/40" : "border-gray-200"
                }`}
              >
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="checkbox"
                      checked={bulk.isSelected(order.id)}
                      onChange={() => bulk.toggleOne(order.id)}
                      aria-label={`Sélectionner ${order.reference}`}
                      className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer"
                    />
                    <span className="font-mono text-xs font-bold bg-[#141414] text-[#d7aa52] px-2.5 py-0.5 rounded">
                      {order.reference}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-gray-100 border border-gray-200 text-gray-700">
                      {order.source}
                    </span>
                    <span className="text-sm font-bold text-gray-900">{order.customerName}</span>
                    <span className="text-xs text-gray-500">• {order.customerPhone}</span>
                    {cleanPhone.length >= 8 && (
                      <a
                        href={`https://wa.me/${cleanPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                      >
                        <Phone className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                  </div>

                  <p className="text-xs text-gray-600">
                    <strong>Livraison :</strong> {order.deliveryCity} — {order.deliveryAddress}
                  </p>

                  {/* Items */}
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="bg-[#faf8f5] border border-gray-200/70 rounded-lg p-3 text-xs space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-gray-900">
                            {item.quantity}x {item.productName}
                          </span>
                          <span className="font-bold text-[#b58b38]">
                            {formatXaf((item.unitPriceXaf + (item.extraFeeXaf || 0)) * item.quantity)}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[11px]">
                          {item.metalColor && (
                            <span className="bg-white border border-gray-200 px-2 py-0.5 rounded">
                              Métal : <strong>{item.metalColor}</strong>
                            </span>
                          )}
                          {item.sizeSpec && (
                            <span className="bg-white border border-gray-200 px-2 py-0.5 rounded">
                              Taille : <strong>{item.sizeSpec}</strong>
                            </span>
                          )}
                          {item.materialChoice && (
                            <span className="bg-white border border-gray-200 px-2 py-0.5 rounded">
                              Matière : <strong>{item.materialChoice}</strong>
                            </span>
                          )}
                          {item.engravingText && (
                            <span className="bg-[#fcf6e8] border border-[#e8d6ad] px-2 py-0.5 rounded text-[#9b7424]">
                              Gravure : <strong>{item.engravingText}</strong>
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Courier & Cash Reconciliation Bar */}
                  <div className="pt-2 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <input
                        type="text"
                        value={draft.courierName}
                        onChange={(e) =>
                          setLogisticsDraft((prev) => ({
                            ...prev,
                            [order.id]: { ...draft, courierName: e.target.value },
                          }))
                        }
                        placeholder="Livreur assigné"
                        className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg"
                      />
                    </div>

                    <select
                      value={draft.collectedMethod}
                      onChange={(e) =>
                        setLogisticsDraft((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, collectedMethod: e.target.value },
                        }))
                      }
                      className="px-2.5 py-1.5 border border-gray-200 rounded-lg bg-white"
                    >
                      <option value="ESPECES">Espèces</option>
                      <option value="ORANGE_MONEY">Orange Money</option>
                      <option value="MTN_MOMO">MTN MoMo</option>
                      <option value="VIREMENT">Virement</option>
                    </select>

                    <input
                      type="number"
                      min={0}
                      value={draft.amountPaidXaf}
                      onChange={(e) =>
                        setLogisticsDraft((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, amountPaidXaf: Number(e.target.value) },
                        }))
                      }
                      placeholder="Encaissé FCFA"
                      className="px-2.5 py-1.5 border border-gray-200 rounded-lg"
                    />

                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() =>
                        patchOrder(order.id, {
                          courierName: draft.courierName,
                          collectedMethod: draft.collectedMethod,
                          amountPaidXaf: draft.amountPaidXaf,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1 border border-gray-300 hover:border-black rounded-lg px-3 py-1.5 font-medium cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Enregistrer suivi</span>
                    </button>
                  </div>
                </div>

                {/* Right Status & Cash Column */}
                <div className="lg:text-right space-y-2 shrink-0 min-w-[220px]">
                  <p className="text-lg font-bold text-[#b58b38]">{formatXaf(order.totalXaf)}</p>
                  <p className="text-[11px] text-gray-500">
                    Reçu : <strong>{formatXaf(order.amountPaidXaf)}</strong> •{" "}
                    {new Date(order.createdAt).toLocaleDateString("fr-FR")}
                  </p>

                  <select
                    disabled={updatingId === order.id}
                    value={order.status}
                    onChange={(e) => patchOrder(order.id, { status: e.target.value })}
                    className="w-full text-xs font-medium px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        Livraison : {opt.label}
                      </option>
                    ))}
                  </select>

                  <select
                    disabled={updatingId === order.id}
                    value={order.paymentStatus}
                    onChange={(e) =>
                      patchOrder(order.id, {
                        paymentStatus: e.target.value,
                        ...(e.target.value === "VERSE_CAISSE" ||
                        e.target.value === "ENCAISSE_LIVREUR"
                          ? { amountPaidXaf: order.totalXaf }
                          : {}),
                      })
                    }
                    className={`w-full text-xs font-semibold px-3 py-2 border rounded-lg ${
                      order.paymentStatus === "VERSE_CAISSE"
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : order.paymentStatus === "ENCAISSE_LIVREUR"
                        ? "bg-[#fcf6e8] border-[#e8d6ad] text-[#9b7424]"
                        : "bg-white border-gray-300 text-gray-800"
                    }`}
                  >
                    {PAYMENT_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        Caisse : {opt.label}
                      </option>
                    ))}
                  </select>

                  <Link
                    href={`/admin/commandes/${order.id}/imprimer`}
                    className="w-full inline-flex items-center justify-center gap-1.5 border border-gray-300 hover:border-black bg-[#faf8f5] text-gray-900 text-xs font-medium px-3 py-2 rounded-lg transition"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Fiche atelier / PDF</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

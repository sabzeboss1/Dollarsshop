"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Check,
  Package,
  FileSpreadsheet,
  Award,
  AlertCircle,
  Smartphone,
  Clock,
  FileCheck,
} from "lucide-react";
import { formatXaf } from "@/lib/utils";

interface TrackOrderResult {
  kind: "ORDER";
  reference: string;
  status: string;
  paymentStatus?: string;
  amountPaidXaf?: number;
  estimatedRange?: string | null;
  proofToken?: string | null;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  deliveryCity: string;
  subtotalXaf: number;
  deliveryFeeXaf: number;
  totalXaf: number;
  items: {
    id: string;
    productName: string;
    quantity: number;
    metalColor: string | null;
    sizeSpec: string | null;
    materialChoice: string | null;
    engravingText: string | null;
    boxOption: string | null;
  }[];
}

interface TrackQuoteResult {
  kind: "QUOTE";
  reference: string;
  requestType: string;
  sampleType: string | null;
  status: string;
  quotedTotalXaf?: number;
  depositPaidXaf?: number;
  createdAt: string;
  updatedAt: string;
  companyName: string;
  contactName: string;
  corporateCategory: string;
  estimatedQty: number;
  deliveryCity: string | null;
}

interface TrackProfessionResult {
  kind: "PROFESSION";
  reference: string;
  mode: string;
  status: string;
  proofToken?: string | null;
  rosterToken?: string | null;
  agreedTotalXaf?: number;
  depositPaidXaf?: number;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  professionName: string;
  productName: string;
  quantity: number;
  metalColor: string;
  materialChoice: string;
  sizeSpec: string;
  emblemChoice: string;
  engravingSummary: string;
  deliveryCity: string;
}

interface TrackListResult {
  kind: "LIST";
  matches: {
    kind: "ORDER" | "PROFESSION" | "QUOTE";
    reference: string;
    status: string;
    label: string;
    createdAt: string;
  }[];
}

type TrackResult = TrackOrderResult | TrackQuoteResult | TrackProfessionResult | TrackListResult;

const PROFESSION_STEPS = [
  { key: "NOUVEAU", label: "Dossier reçu" },
  { key: "MAQUETTE_ENVOYEE", label: "Bon à Graver envoyé" },
  { key: "BON_A_GRAVER_VALIDE", label: "Bon à Graver validé" },
  { key: "EN_GRAVURE", label: "En gravure atelier" },
  { key: "EN_LIVRAISON", label: "En livraison" },
  { key: "LIVRE", label: "Livré" },
];

const ORDER_STEPS = [
  { key: "NOUVEAU", label: "Reçue", message: "Nous avons bien reçu votre commande." },
  { key: "CONFIRME", label: "Validée", message: "Le dessin et le texte sont validés." },
  { key: "EN_PREPARATION", label: "En fabrication", message: "Votre bijou prend forme." },
  { key: "PRET", label: "Prête", message: "Votre bijou est prêt." },
  { key: "EN_LIVRAISON", label: "En route", message: "Votre bijou est en chemin." },
  {
    key: "LIVRE",
    label: "Remise",
    message: "Votre bijou est entre vos mains. Montrez-le-nous en photo !",
  },
];

const QUOTE_STEPS = [
  { key: "NOUVEAU", label: "Dossier reçu" },
  { key: "EN_ETUDE", label: "Étude atelier" },
  { key: "ECHANTILLON_EN_COURS", label: "Échantillon en cours" },
  { key: "ECHANTILLON_LIVRE", label: "Échantillon remis" },
  { key: "DEVIS_ENVOYE", label: "Devis envoyé" },
  { key: "VALIDE", label: "Validé" },
];

export function TrackingClient({ initialRef = "" }: { initialRef?: string }) {
  const [reference, setReference] = useState(initialRef);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackResult | null>(null);

  const runSearch = async (refToQuery: string, phoneToQuery: string) => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: refToQuery, phone: phoneToQuery }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Aucun dossier trouvé.");
        return;
      }
      setResult(data);
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runSearch(reference, phone);
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Référence (optionnel si numéro complet)
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Ex. CMD-2026-..., MET-... ou laisser vide"
              className="w-full text-sm font-mono px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Téléphone (complet ou 4 derniers chiffres) *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ex. 699 00 00 00"
              className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-6 py-3 rounded-lg transition cursor-pointer disabled:opacity-50"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? "Recherche..." : "Consulter mon suivi"}</span>
        </button>

        {error && (
          <div className="flex items-start gap-2 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Phone-only list of matches */}
      {result?.kind === "LIST" && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-serif-title text-lg font-bold text-gray-900">
            Vos dossiers associés ({result.matches.length})
          </h2>
          <div className="divide-y divide-gray-100">
            {result.matches.map((m) => (
              <button
                key={m.reference}
                type="button"
                onClick={() => {
                  setReference(m.reference);
                  runSearch(m.reference, phone);
                }}
                className="w-full py-3.5 text-left flex flex-wrap items-center justify-between gap-2 hover:bg-[#faf8f5] px-2 rounded-lg transition cursor-pointer"
              >
                <div>
                  <span className="font-mono text-xs font-bold bg-[#141414] text-[#d7aa52] px-2 py-0.5 rounded mr-2">
                    {m.reference}
                  </span>
                  <span className="text-xs font-semibold text-gray-900">{m.label}</span>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {new Date(m.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded bg-gray-100 text-gray-800">
                  {m.status.replaceAll("_", " ")} →
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* B2C Order Result */}
      {result?.kind === "ORDER" && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b58b38] flex items-center gap-1.5">
                <Package className="w-4 h-4" />
                <span>COMMANDE B2C</span>
              </p>
              <h2 className="font-serif-title text-2xl font-bold text-gray-900 mt-1">
                {result.reference}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {result.customerName} • {result.deliveryCity} • Passée le{" "}
                {new Date(result.createdAt).toLocaleDateString("fr-FR")}
              </p>
              {result.estimatedRange && (
                <p className="text-xs font-semibold text-[#b58b38] mt-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Livraison estimée : {result.estimatedRange}</span>
                </p>
              )}
            </div>
            <div className="text-right space-y-1">
              <p className="text-xl font-bold text-gray-900">{formatXaf(result.totalXaf)}</p>
              {(result.amountPaidXaf ?? 0) > 0 && (
                <p className="text-[11px] font-semibold text-emerald-700">
                  Déjà réglé : {formatXaf(result.amountPaidXaf || 0)}
                </p>
              )}
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                {result.totalXaf - (result.amountPaidXaf || 0) > 0 &&
                  result.status !== "ANNULE" &&
                  result.status !== "LIVRE" && (
                    <Link
                      href={`/payer/${encodeURIComponent(result.reference)}`}
                      className="inline-flex items-center gap-1.5 bg-black text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-[#d7aa52]" />
                      <span>Payer / Justificatif Mobile Money</span>
                    </Link>
                  )}
                {result.proofToken && (
                  <Link
                    href={`/bon-a-graver/${result.proofToken}`}
                    className="inline-flex items-center gap-1.5 bg-[#fcf6e8] border border-[#e8d6ad] text-gray-900 text-[11px] font-semibold px-3 py-1.5 rounded-lg"
                  >
                    <FileCheck className="w-3.5 h-3.5 text-[#b58b38]" />
                    <span>Valider mon Bon à Graver</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {ORDER_STEPS.map((st, idx) => {
              const currentIdx = ORDER_STEPS.findIndex((s) => s.key === result.status);
              const done = currentIdx >= idx;
              const isCurrent = currentIdx === idx;
              return (
                <div
                  key={st.key}
                  className={`p-3 rounded-xl border text-xs ${
                    isCurrent
                      ? "bg-[#fcf6e8] border-[#b58b38] text-gray-900 font-semibold"
                      : done
                      ? "bg-[#faf8f5] border-[#c59a3f] text-gray-900 font-semibold"
                      : "bg-white border-gray-200 text-gray-400"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {done && <Check className="w-3.5 h-3.5 text-[#b58b38] shrink-0" />}
                    <span>{st.label}</span>
                  </div>
                  {isCurrent && (
                    <p className="text-[11px] font-normal text-gray-600 mt-1.5 leading-snug">
                      {st.message}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl">
            {result.items.map((it) => (
              <div key={it.id} className="p-4 text-xs">
                <p className="font-bold text-gray-900">
                  {it.quantity}x {it.productName}
                </p>
                <p className="text-gray-600 mt-0.5">
                  {[it.metalColor, it.sizeSpec, it.materialChoice, it.boxOption]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
                {it.engravingText && (
                  <p className="text-[#b58b38] font-semibold mt-0.5">
                    Gravure : « {it.engravingText} »
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profession Order Result */}
      {result?.kind === "PROFESSION" && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b58b38] flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                <span>CORPS DE MÉTIER • {result.professionName}</span>
              </p>
              <h2 className="font-serif-title text-2xl font-bold text-gray-900 mt-1">
                {result.reference}
              </h2>
              <p className="text-xs text-gray-600 mt-0.5">
                {result.quantity}x {result.productName} • {result.metalColor} • {result.sizeSpec}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {result.proofToken && (
                <Link
                  href={`/bon-a-graver/${result.proofToken}`}
                  className="inline-flex items-center gap-1.5 bg-black text-white text-xs font-semibold px-4 py-2 rounded-lg"
                >
                  <FileCheck className="w-4 h-4 text-[#d7aa52]" />
                  <span>Valider le Bon à Graver</span>
                </Link>
              )}
              {(result.agreedTotalXaf ?? 0) > (result.depositPaidXaf ?? 0) && (
                <Link
                  href={`/payer/${encodeURIComponent(result.reference)}`}
                  className="inline-flex items-center gap-1.5 bg-[#faf8f5] border border-[#e8d6ad] text-gray-900 text-xs font-semibold px-4 py-2 rounded-lg"
                >
                  <Smartphone className="w-4 h-4 text-[#b58b38]" />
                  <span>Régler acompte</span>
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PROFESSION_STEPS.map((st, idx) => {
              const currentIdx = PROFESSION_STEPS.findIndex((s) => s.key === result.status);
              const done = currentIdx >= idx;
              return (
                <div
                  key={st.key}
                  className={`p-3 rounded-xl border text-xs ${
                    done
                      ? "bg-[#faf8f5] border-[#c59a3f] text-gray-900 font-semibold"
                      : "bg-white border-gray-200 text-gray-400"
                  }`}
                >
                  {st.label}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Corporate Quote Result */}
      {result?.kind === "QUOTE" && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b58b38] flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4" />
                <span>DOSSIER CORPORATE DB INDUSTRIE</span>
              </p>
              <h2 className="font-serif-title text-2xl font-bold text-gray-900 mt-1">
                {result.reference} — {result.companyName}
              </h2>
              <p className="text-xs text-gray-600 mt-0.5">
                {result.corporateCategory} • {result.estimatedQty} pièces
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/devis/${encodeURIComponent(result.reference)}`}
                className="inline-flex items-center gap-1.5 bg-black text-white text-xs font-semibold px-4 py-2 rounded-lg"
              >
                <FileCheck className="w-4 h-4 text-[#d7aa52]" />
                <span>Consulter &amp; Valider le Devis</span>
              </Link>
              <Link
                href={`/payer/${encodeURIComponent(result.reference)}`}
                className="inline-flex items-center gap-1.5 bg-[#faf8f5] border border-[#e8d6ad] text-gray-900 text-xs font-semibold px-4 py-2 rounded-lg"
              >
                <Smartphone className="w-4 h-4 text-[#b58b38]" />
                <span>Payer échantillon / acompte</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {QUOTE_STEPS.map((st, idx) => {
              const currentIdx = QUOTE_STEPS.findIndex((s) => s.key === result.status);
              const done = currentIdx >= idx;
              return (
                <div
                  key={st.key}
                  className={`p-3 rounded-xl border text-xs ${
                    done
                      ? "bg-[#faf8f5] border-[#c59a3f] text-gray-900 font-semibold"
                      : "bg-white border-gray-200 text-gray-400"
                  }`}
                >
                  {st.label}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

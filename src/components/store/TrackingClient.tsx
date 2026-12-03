"use client";

import { useState } from "react";
import { Search, Check, Package, FileSpreadsheet, Award, AlertCircle } from "lucide-react";
import { formatXaf } from "@/lib/utils";

interface TrackOrderResult {
  kind: "ORDER";
  reference: string;
  status: string;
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

const PROFESSION_STEPS = [
  { key: "NOUVEAU", label: "Dossier reçu" },
  { key: "MAQUETTE_ENVOYEE", label: "Bon à Graver envoyé" },
  { key: "BON_A_GRAVER_VALIDE", label: "Bon à Graver validé" },
  { key: "EN_GRAVURE", label: "En gravure atelier" },
  { key: "EN_LIVRAISON", label: "En livraison" },
  { key: "LIVRE", label: "Livré" },
];

const ORDER_STEPS = [
  { key: "NOUVEAU", label: "Reçue" },
  { key: "CONFIRME", label: "Confirmée" },
  { key: "EN_PREPARATION", label: "Atelier & Gravure" },
  { key: "EN_LIVRAISON", label: "En livraison" },
  { key: "LIVRE", label: "Livrée" },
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
  const [result, setResult] = useState<
    TrackOrderResult | TrackQuoteResult | TrackProfessionResult | null
  >(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, phone }),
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

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Numéro de référence *
            </label>
            <input
              type="text"
              required
              value={reference}
              onChange={(e) => setReference(e.target.value.toUpperCase())}
              placeholder="Ex. CMD-2026-..., MET-2026-... ou ECH-2026-..."
              className="w-full text-sm font-mono px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Téléphone utilisé (ou 4 derniers chiffres) *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ex. 655 12 34 56 ou 3456"
              className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-sm font-semibold px-6 py-3 rounded-lg transition disabled:opacity-50 cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? "Recherche..." : "Consulter l'avancement"}</span>
        </button>
      </form>

      {result && result.kind === "ORDER" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-[#faf8f5] border border-[#e8d6ad] flex items-center justify-center text-[#b58b38]">
                <Package className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-xs font-mono font-bold text-[#b58b38]">{result.reference}</p>
                <h2 className="font-serif-title text-xl font-bold text-gray-900">
                  Commande de {result.customerName}
                </h2>
              </div>
            </div>
            <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-[#faf8f5] border border-gray-200 text-gray-900">
              {result.status.replaceAll("_", " ")}
            </span>
          </div>

          {result.status === "ANNULE" ? (
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              Cette commande a été annulée. Contactez notre service client pour plus d&apos;informations.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {ORDER_STEPS.map((st, idx) => {
                const currentIdx = ORDER_STEPS.findIndex((s) => s.key === result.status);
                const done = idx <= currentIdx;
                return (
                  <div
                    key={st.key}
                    className={`p-3 rounded-lg border text-center text-xs ${
                      done
                        ? "bg-[#faf8f5] border-black text-gray-900 font-semibold"
                        : "bg-gray-50 border-gray-200 text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full mx-auto mb-1.5 flex items-center justify-center text-[11px] ${
                        done ? "bg-black text-white" : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </div>
                    {st.label}
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2 pt-2">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Articles commandés
            </p>
            {result.items.map((it) => (
              <div
                key={it.id}
                className="bg-[#faf8f5] border border-gray-200/80 rounded-lg p-3.5 text-xs space-y-1"
              >
                <p className="font-semibold text-gray-900">
                  {it.quantity}x {it.productName}
                </p>
                {it.metalColor && (
                  <p className="text-gray-600">
                    {it.metalColor} • {it.sizeSpec} • {it.materialChoice}
                  </p>
                )}
                {it.engravingText && (
                  <p className="text-[#9b7424]">Gravure : « {it.engravingText} »</p>
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4 text-xs">
            <p className="text-gray-500">
              Ville : <strong className="text-gray-900">{result.deliveryCity}</strong> • Paiement à
              la livraison
            </p>
            <p className="text-base font-bold text-[#b58b38]">
              Total à régler : {formatXaf(result.totalXaf)}
            </p>
          </div>
        </div>
      )}

      {result && result.kind === "PROFESSION" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-[#fcf6e8] border border-[#e8d6ad] flex items-center justify-center text-[#b58b38]">
                <Award className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-xs font-mono font-bold text-[#b58b38]">{result.reference}</p>
                <h2 className="font-serif-title text-xl font-bold text-gray-900">
                  {result.professionName} — {result.productName}
                </h2>
              </div>
            </div>
            <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-[#fcf6e8] border border-[#e8d6ad] text-[#9b7424]">
              {result.status.replaceAll("_", " ")}
            </span>
          </div>

          {result.status === "ANNULE" ? (
            <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              Ce dossier a été annulé.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {PROFESSION_STEPS.map((st, idx) => {
                const currentIdx = PROFESSION_STEPS.findIndex((s) => s.key === result.status);
                const done = idx <= currentIdx;
                return (
                  <div
                    key={st.key}
                    className={`p-3 rounded-lg border text-center text-[11px] ${
                      done
                        ? "bg-[#faf8f5] border-black text-gray-900 font-semibold"
                        : "bg-gray-50 border-gray-200 text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full mx-auto mb-1.5 flex items-center justify-center ${
                        done ? "bg-black text-[#d7aa52]" : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </div>
                    {st.label}
                  </div>
                );
              })}
            </div>
          )}

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#faf8f5] border border-gray-200 rounded-lg p-4 text-xs">
            <div>
              <dt className="text-gray-500">Finition &amp; Taille</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">
                {result.metalColor} • {result.sizeSpec}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Emblème &amp; Gravure</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">
                {result.emblemChoice}
                {result.engravingSummary ? ` (${result.engravingSummary})` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Quantité &amp; Remise</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">
                {result.quantity} pc(s) • {result.deliveryCity}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {result && result.kind === "QUOTE" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-[#141414] flex items-center justify-center text-[#d7aa52]">
                <FileSpreadsheet className="w-5 h-5" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-xs font-mono font-bold text-[#b58b38]">{result.reference}</p>
                <h2 className="font-serif-title text-xl font-bold text-gray-900">
                  {result.companyName} — {result.corporateCategory}
                </h2>
              </div>
            </div>
            <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-[#fcf6e8] border border-[#e8d6ad] text-[#9b7424]">
              {result.status.replaceAll("_", " ")}
            </span>
          </div>

          {result.status === "REFUSE" ? (
            <div className="p-4 rounded-lg bg-gray-100 border border-gray-200 text-xs text-gray-700">
              Ce dossier est clôturé. Contactez notre équipe DB Industrie pour ouvrir une nouvelle demande.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {QUOTE_STEPS.map((st, idx) => {
                const currentIdx = QUOTE_STEPS.findIndex((s) => s.key === result.status);
                const done = idx <= currentIdx;
                return (
                  <div
                    key={st.key}
                    className={`p-3 rounded-lg border text-center text-[11px] ${
                      done
                        ? "bg-[#faf8f5] border-black text-gray-900 font-semibold"
                        : "bg-gray-50 border-gray-200 text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full mx-auto mb-1.5 flex items-center justify-center ${
                        done ? "bg-[#141414] text-[#d7aa52]" : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </div>
                    {st.label}
                  </div>
                );
              })}
            </div>
          )}

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#faf8f5] border border-gray-200 rounded-lg p-4 text-xs">
            <div>
              <dt className="text-gray-500">Contact</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">{result.contactName}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Quantité cible</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">{result.estimatedQty} pièces</dd>
            </div>
            <div>
              <dt className="text-gray-500">Type de demande</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">
                {result.requestType.replaceAll("_", " ")}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Copy,
  Check,
  Upload,
  CheckCircle2,
  Clock,
  AlertCircle,
  Smartphone,
  Building2,
  Search,
  Printer,
} from "lucide-react";
import { formatXaf } from "@/lib/utils";
import type { PaymentTargetSummary } from "@/server/modules/payments/payment.service";

interface PaymentConfig {
  omMerchantCode: string | null;
  omMerchantName: string | null;
  omUssdTemplate: string;
  momoMerchantCode: string | null;
  momoMerchantName: string | null;
  momoUssdTemplate: string;
  paymentExpiryHours: number;
}

export function PaymentPageClient({
  target,
  paymentConfig,
}: {
  target: PaymentTargetSummary;
  paymentConfig: PaymentConfig;
}) {
  const router = useRouter();
  const [method, setMethod] = useState<"OM_MANUEL" | "MOMO_MANUEL" | "VIREMENT">("OM_MANUEL");
  const canChooseDeposit =
    target.suggestedDepositXaf > 0 && target.suggestedDepositXaf < target.amountDueXaf;
  const [payMode, setPayMode] = useState<"FULL" | "DEPOSIT">(
    canChooseDeposit ? "DEPOSIT" : "FULL"
  );

  const amountToPay =
    payMode === "DEPOSIT" && canChooseDeposit ? target.suggestedDepositXaf : target.amountDueXaf;

  const [transactionRef, setTransactionRef] = useState("");
  const [payerPhone, setPayerPhone] = useState(target.customerPhone || "");
  const [proofUrl, setProofUrl] = useState("");
  const [proofName, setProofName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const activeCode =
    method === "OM_MANUEL"
      ? paymentConfig.omMerchantCode || "699000000"
      : paymentConfig.momoMerchantCode || "677000000";

  const activeName =
    method === "OM_MANUEL"
      ? paymentConfig.omMerchantName || "DOLLARS BIJOUX DB INDUSTRIE"
      : paymentConfig.momoMerchantName || "DOLLARS BIJOUX DB INDUSTRIE";

  const rawUssd = (
    method === "OM_MANUEL" ? paymentConfig.omUssdTemplate : paymentConfig.momoUssdTemplate
  )
    .replace("{code}", activeCode)
    .replace("{amount}", String(amountToPay));

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleUploadProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur d'importation de la capture.");
        return;
      }
      setProofUrl(data.url);
      setProofName(file.name);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!transactionRef.trim() && !proofUrl) {
      setError(
        "Veuillez saisir l'ID de transaction reçu par SMS ou importer la capture de votre paiement."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetReference: target.reference,
          method,
          type:
            target.kind === "QUOTE" && target.description.toLowerCase().includes("échantillon")
              ? "ECHANTILLON"
              : payMode === "DEPOSIT"
              ? "ACOMPTE"
              : "TOTAL",
          amountXaf: amountToPay,
          transactionRef: transactionRef.trim(),
          proofUrl,
          payerPhone: payerPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error ||
            "Le paiement n'a pas abouti. Réessayez ou écrivez-nous sur WhatsApp, nous gardons votre panier."
        );
        return;
      }
      setSuccessMsg(data.message);
      setTransactionRef("");
      setProofUrl("");
      setProofName("");
      router.refresh();
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  const isFullyPaid = target.amountDueXaf <= 0 && target.totalXaf > 0;
  const hasPendingVerification = target.payments.some((p) => p.status === "EN_VERIFICATION");

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Summary Card */}
      <div className="bg-[#141414] text-white rounded-2xl p-6 border border-neutral-800 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d7aa52]">
              RÈGLEMENT SÉCURISÉ • DOLLARS BIJOUX
            </p>
            <h1 className="font-serif-title text-2xl sm:text-3xl font-bold mt-1">
              Dossier {target.reference}
            </h1>
            <p className="text-xs text-neutral-300 mt-1">
              {target.customerName} • {target.description}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-neutral-400">Reste à régler</p>
            <p className="text-2xl font-bold text-[#d7aa52]">{formatXaf(target.amountDueXaf)}</p>
            {target.amountPaidXaf > 0 && (
              <p className="text-[11px] text-emerald-400">
                Déjà réglé : {formatXaf(target.amountPaidXaf)}
              </p>
            )}
          </div>
        </div>
      </div>

      {isFullyPaid ? (
        <div className="bg-white border border-emerald-200 rounded-2xl p-8 text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" strokeWidth={1.75} />
          <h2 className="font-serif-title text-2xl font-bold text-gray-900">
            Paiement intégralement validé
          </h2>
          <p className="text-xs sm:text-sm text-gray-600">
            Votre règlement de <strong>{formatXaf(target.amountPaidXaf)}</strong> est confirmé. Votre
            commande suit son cours en atelier.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 bg-black text-white text-xs font-semibold px-5 py-3 rounded-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimer mon reçu</span>
            </button>
            <Link
              href={`/suivi?ref=${encodeURIComponent(target.reference)}`}
              className="inline-flex items-center gap-2 border border-gray-300 hover:border-black text-gray-900 text-xs font-semibold px-5 py-3 rounded-lg"
            >
              <Search className="w-4 h-4" />
              <span>Suivre mon dossier</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-7 space-y-6 shadow-sm">
          {hasPendingVerification && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Paiement en cours de vérification</p>
                <p className="mt-0.5 text-amber-800">
                  Nous avons bien reçu votre justificatif. Dès validation par notre caisse, vous
                  recevrez un SMS de confirmation automatiquement.
                </p>
              </div>
            </div>
          )}

          {/* Step 1: Operator + Amount choice */}
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
              1. Choisissez votre moyen de paiement
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                {
                  id: "OM_MANUEL" as const,
                  label: "Orange Money",
                  sub: "Code marchand / dépôt",
                  icon: Smartphone,
                },
                {
                  id: "MOMO_MANUEL" as const,
                  label: "MTN MoMo",
                  sub: "Code marchand / dépôt",
                  icon: Smartphone,
                },
                {
                  id: "VIREMENT" as const,
                  label: "Virement bancaire",
                  sub: "Entreprises & B2B",
                  icon: Building2,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMethod(opt.id)}
                    className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? "bg-[#141414] text-white border-[#141414]"
                        : "bg-[#faf8f5] text-gray-900 border-gray-200 hover:border-black"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mb-1.5 ${active ? "text-[#d7aa52]" : "text-[#b58b38]"}`}
                      strokeWidth={1.75}
                    />
                    <p className="text-xs font-bold">{opt.label}</p>
                    <p className={`text-[11px] ${active ? "text-neutral-300" : "text-gray-500"}`}>
                      {opt.sub}
                    </p>
                  </button>
                );
              })}
            </div>

            {canChooseDeposit && (
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPayMode("DEPOSIT")}
                  className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                    payMode === "DEPOSIT"
                      ? "bg-[#fcf6e8] border-[#b58b38] text-gray-900"
                      : "bg-white border-gray-200 text-gray-600"
                  }`}
                >
                  Acompte : {formatXaf(target.suggestedDepositXaf)}
                </button>
                <button
                  type="button"
                  onClick={() => setPayMode("FULL")}
                  className={`p-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                    payMode === "FULL"
                      ? "bg-[#fcf6e8] border-[#b58b38] text-gray-900"
                      : "bg-white border-gray-200 text-gray-600"
                  }`}
                >
                  Total : {formatXaf(target.amountDueXaf)}
                </button>
              </div>
            )}
          </div>

          {/* Step 2: Copyable Merchant Instructions */}
          <div className="bg-[#faf8f5] border border-[#e8d6ad] rounded-xl p-4 sm:p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#b58b38]">
              2. Effectuez le dépôt avec ces coordonnées exactes
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">
                    {method === "VIREMENT" ? "Bénéficiaire" : "Numéro / Code Marchand"}
                  </p>
                  <p className="font-mono text-sm font-bold text-gray-900 mt-0.5">
                    {method === "VIREMENT" ? activeName : activeCode}
                  </p>
                  {method !== "VIREMENT" && (
                    <p className="text-[10px] text-gray-500">{activeName}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => copyValue("code", method === "VIREMENT" ? activeName : activeCode)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-gray-100 hover:bg-black hover:text-white text-[11px] font-semibold transition cursor-pointer shrink-0"
                >
                  {copiedKey === "code" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-semibold">
                    Montant exact à envoyer
                  </p>
                  <p className="font-mono text-sm font-bold text-[#b58b38] mt-0.5">
                    {formatXaf(amountToPay)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue("amount", String(amountToPay))}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-gray-100 hover:bg-black hover:text-white text-[11px] font-semibold transition cursor-pointer shrink-0"
                >
                  {copiedKey === "amount" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold">
                  Référence / Motif à indiquer
                </p>
                <p className="font-mono font-bold text-gray-900">{target.reference}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyValue("ref", target.reference)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-gray-100 hover:bg-black hover:text-white text-[11px] font-semibold transition cursor-pointer"
                >
                  {copiedKey === "ref" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copier</span>
                </button>
                {method !== "VIREMENT" && (
                  <a
                    href={`tel:${encodeURIComponent(rawUssd)}`}
                    className="sm:hidden inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-black text-[#d7aa52] text-[11px] font-bold"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Composer USSD</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Step 3: Submit Transaction ID or Proof Screenshot */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
              3. Confirmez votre transaction ici (pas besoin d&apos;écrire sur WhatsApp)
            </p>

            {error && (
              <div className="flex items-start gap-2 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-start gap-2 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-gray-800">
                  ID de transaction reçu par SMS
                </span>
                <input
                  type="text"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="Ex. MP261211.1422.A83921"
                  className="mt-1 w-full text-sm font-mono px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-gray-800">
                  Numéro ayant effectué le paiement
                </span>
                <input
                  type="tel"
                  value={payerPhone}
                  onChange={(e) => setPayerPhone(e.target.value)}
                  placeholder="Ex. 699 00 00 00"
                  className="mt-1 w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </label>
            </div>

            <div>
              <span className="block text-xs font-semibold text-gray-800 mb-1.5">
                Ou importer la capture d&apos;écran / reçu (JPG, PNG, PDF)
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 bg-[#faf8f5] border border-gray-300 hover:border-black text-gray-900 text-xs font-semibold px-4 py-2.5 rounded-lg cursor-pointer transition">
                  <Upload className="w-4 h-4 text-[#b58b38]" />
                  <span>{uploading ? "Import en cours..." : "Importer mon reçu"}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={handleUploadProof}
                    className="hidden"
                  />
                </label>
                {proofName && (
                  <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> {proofName}
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full bg-black hover:bg-neutral-800 disabled:opacity-50 text-white text-sm font-semibold py-3.5 rounded-xl transition cursor-pointer"
            >
              {submitting
                ? "Enregistrement..."
                : `Valider mon justificatif (${formatXaf(amountToPay)})`}
            </button>
          </form>
        </div>
      )}

      {/* Submitted Payments History */}
      {target.payments.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
          <h3 className="font-serif-title text-base font-bold text-gray-900">
            Historique de vos règlements ({target.payments.length})
          </h3>
          <div className="divide-y divide-gray-100 text-xs">
            {target.payments.map((p) => (
              <div key={p.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-gray-900">{p.reference}</span>{" "}
                  <span className="text-gray-500">
                    • {p.method.replace("_MANUEL", "")} • {formatXaf(p.amountXaf)}
                  </span>
                  {p.transactionRef && (
                    <p className="text-[11px] font-mono text-gray-500">ID : {p.transactionRef}</p>
                  )}
                  {p.rejectionReason && (
                    <p className="text-[11px] text-red-600 mt-0.5">Motif : {p.rejectionReason}</p>
                  )}
                </div>
                <span
                  className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded ${
                    p.status === "VALIDE"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : p.status === "REJETE" || p.status === "EXPIRE"
                      ? "bg-red-50 text-red-700 border border-red-200"
                      : "bg-amber-50 text-amber-800 border border-amber-200"
                  }`}
                >
                  {p.status.replaceAll("_", " ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

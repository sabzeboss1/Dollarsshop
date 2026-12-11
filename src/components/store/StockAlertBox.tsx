"use client";

import { useState } from "react";
import { Bell, CheckCircle2, AlertCircle } from "lucide-react";

interface StockAlertBoxProps {
  productId: string;
  productName: string;
  variantHint?: string;
}

export function StockAlertBox({ productId, productName, variantHint }: StockAlertBoxProps) {
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/stock-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          phone: phone.trim(),
          variant: variantHint || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'enregistrer votre alerte.");
        return;
      }
      setDoneMsg(data.message);
      setPhone("");
    } catch {
      setError("Erreur réseau.");
    } finally {
      setSubmitting(false);
    }
  };

  if (doneMsg) {
    return (
      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5">
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{doneMsg}</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#faf8f5] border border-[#e8d6ad] rounded-xl p-4 space-y-2.5"
    >
      <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
        <Bell className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
        <span>Me prévenir par SMS dès le retour en stock</span>
      </div>
      <p className="text-[11px] text-gray-600">
        Laissez votre numéro : vous recevrez un SMS automatique dès que « {productName} » sera de
        nouveau disponible.
      </p>
      {error && (
        <p className="text-[11px] text-red-700 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" /> {error}
        </p>
      )}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Votre numéro (ex. 699 00 00 00)"
          className="flex-1 bg-white text-xs px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
        />
        <button
          type="submit"
          disabled={submitting}
          className="bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition cursor-pointer shrink-0"
        >
          {submitting ? "Enregistrement..." : "M'avertir par SMS"}
        </button>
      </div>
    </form>
  );
}

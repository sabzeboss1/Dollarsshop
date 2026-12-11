"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, MapPin, CheckCircle2, RotateCcw, Package } from "lucide-react";
import { formatXaf } from "@/lib/utils";

interface CourierProps {
  token: string;
  reference: string;
  customerName: string;
  customerPhone: string;
  deliveryCity: string;
  deliveryAddress: string;
  totalXaf: number;
  amountPaidXaf: number;
  status: string;
  items: { productName: string; quantity: number }[];
}

export function CourierDeliveryClient({
  token,
  reference,
  customerName,
  customerPhone,
  deliveryCity,
  deliveryAddress,
  totalXaf,
  amountPaidXaf,
  status,
  items,
}: CourierProps) {
  const router = useRouter();
  const balanceToCollect = Math.max(0, totalXaf - amountPaidXaf);
  const [collectedAmount, setCollectedAmount] = useState(balanceToCollect);
  const [collectedMethod, setCollectedMethod] = useState("ESPECES");
  const [returnReason, setReturnReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [doneStatus, setDoneStatus] = useState<string | null>(
    status === "LIVRE" || status === "RETOURNE" ? status : null
  );

  const submitAction = async (action: "LIVRE" | "RETOURNE") => {
    setBusy(true);
    try {
      const res = await fetch(`/api/livreur/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          collectedAmountXaf: action === "LIVRE" ? Number(collectedAmount) || 0 : 0,
          collectedMethod,
          returnReason,
        }),
      });
      if (res.ok) {
        setDoneStatus(action);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="bg-[#141414] text-white p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d7aa52]">
          FICHE COURSE LIVREUR • DB INDUSTRIE
        </p>
        <h1 className="font-mono text-xl font-bold mt-1">{reference}</h1>
      </div>

      <div className="p-5 space-y-4 text-xs">
        <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-4 space-y-2">
          <p className="text-sm font-bold text-gray-900">{customerName}</p>
          <p className="flex items-start gap-1.5 text-gray-700">
            <MapPin className="w-4 h-4 text-[#b58b38] shrink-0 mt-0.5" />
            <span>
              {deliveryCity} — {deliveryAddress}
            </span>
          </p>
          <a
            href={`tel:${customerPhone.replace(/[^\d+]/g, "")}`}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-black text-white font-semibold rounded-lg py-2.5 mt-2"
          >
            <Phone className="w-4 h-4 text-[#d7aa52]" />
            <span>Appeler le client ({customerPhone})</span>
          </a>
        </div>

        <div className="border border-gray-200 rounded-xl p-4 space-y-1.5">
          <p className="text-[10px] font-bold uppercase text-gray-500 flex items-center gap-1">
            <Package className="w-3.5 h-3.5" /> Colis à remettre
          </p>
          {items.map((it, idx) => (
            <p key={idx} className="font-semibold text-gray-900">
              {it.quantity}x {it.productName}
            </p>
          ))}
          <div className="pt-2 mt-2 border-t border-gray-100 flex justify-between">
            <span className="text-gray-600">Reste à encaisser</span>
            <span className="text-base font-bold text-[#b58b38]">
              {balanceToCollect === 0 ? "DÉJÀ PAYÉ (0 FCFA)" : formatXaf(balanceToCollect)}
            </span>
          </div>
        </div>

        {doneStatus ? (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center text-emerald-900 font-bold">
            Course clôturée : {doneStatus}
          </div>
        ) : (
          <div className="space-y-3 pt-2">
            {balanceToCollect > 0 && (
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-gray-500">
                    Montant encaissé
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={collectedAmount}
                    onChange={(e) => setCollectedAmount(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg font-mono font-bold"
                  />
                </label>
                <label className="block">
                  <span className="text-[10px] font-bold uppercase text-gray-500">Mode reçu</span>
                  <select
                    value={collectedMethod}
                    onChange={(e) => setCollectedMethod(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="ESPECES">Espèces</option>
                    <option value="OM">Orange Money</option>
                    <option value="MOMO">MTN MoMo</option>
                  </select>
                </label>
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => submitAction("LIVRE")}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl py-3 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirmer la livraison</span>
            </button>

            <div className="pt-2 border-t border-gray-100 space-y-2">
              <input
                type="text"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder="Motif si échec / retour colis..."
                className="w-full px-3 py-2 border border-gray-200 rounded-lg"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => submitAction("RETOURNE")}
                className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 border border-red-300 text-red-700 font-semibold rounded-xl py-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Signaler retour colis</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

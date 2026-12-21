"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Truck,
  ShieldCheck,
  Search,
  Printer,
  Smartphone,
  Wallet,
  Clock,
} from "lucide-react";
import { useCartStore } from "@/store/cart";
import { formatXaf } from "@/lib/utils";
import { trackPurchase } from "@/lib/analytics";

interface CreatedOrder {
  reference: string;
  customerName: string;
  deliveryCity: string;
  deliveryAddress: string;
  subtotalXaf: number;
  deliveryFeeXaf: number;
  totalXaf: number;
  paymentMethod: string;
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPriceXaf: number;
    engravingText: string | null;
    estimatedDeliveryLabel?: string | null;
  }[];
}

interface DeliveryZoneItem {
  id: string;
  city: string;
  feeXaf: number;
  estimatedDelay: string;
  minDays: number;
  maxDays: number;
}

interface PublicStoreConfig {
  whatsappNumber: string;
  freeShippingThresholdXaf: number;
  defaultDeliveryFeeXaf: number;
  engravingDepositPercent: number;
  requireDepositOnEngraving: boolean;
  zones: DeliveryZoneItem[];
}

const PROFILE_STORAGE_KEY = "dollars-bijoux-customer-profile-v1";

export default function CommandePage() {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [storeConfig, setStoreConfig] = useState<PublicStoreConfig>({
    whatsappNumber: "",
    freeShippingThresholdXaf: 40000,
    defaultDeliveryFeeXaf: 2500,
    engravingDepositPercent: 70,
    requireDepositOnEngraving: true,
    zones: [],
  });

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [selectedZoneCity, setSelectedZoneCity] = useState("");
  const [customCity, setCustomCity] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentChoice, setPaymentChoice] = useState<"MOBILE_MONEY" | "CASH_ON_DELIVERY">(
    "MOBILE_MONEY"
  );
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<CreatedOrder | null>(null);
  const [confirmedEstRange, setConfirmedEstRange] = useState<string | null>(null);

  const hasEngravedItem = items.some((i) => Boolean(i.engravingText?.trim()));
  const mustPayOnline = storeConfig.requireDepositOnEngraving && hasEngravedItem;

  useEffect(() => {
    setMounted(true);
    // Restore remembered customer info for 1-screen returning checkout
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.customerName) setCustomerName(parsed.customerName);
        if (parsed.customerPhone) setCustomerPhone(parsed.customerPhone);
        if (parsed.customerEmail) setCustomerEmail(parsed.customerEmail);
        if (parsed.deliveryAddress) setDeliveryAddress(parsed.deliveryAddress);
        if (parsed.selectedZoneCity) setSelectedZoneCity(parsed.selectedZoneCity);
      }
    } catch {
      // ignore
    }

    fetch("/api/store-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setStoreConfig(data);
          setSelectedZoneCity((prev) => prev || data.zones?.[0]?.city || "");
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (mustPayOnline) {
      setPaymentChoice("MOBILE_MONEY");
    }
  }, [mustPayOnline]);

  const subtotalXaf = items.reduce(
    (acc, item) => acc + (item.priceXaf + (item.extraFeeXaf || 0)) * item.quantity,
    0
  );

  const effectiveCity =
    selectedZoneCity === "__OTHER__" ? customCity.trim() : selectedZoneCity;

  const matchedZone = storeConfig.zones.find((z) => z.city === selectedZoneCity);
  const baseDeliveryFee = matchedZone
    ? matchedZone.feeXaf
    : storeConfig.defaultDeliveryFeeXaf;
  const isFreeShipping =
    storeConfig.freeShippingThresholdXaf > 0 &&
    subtotalXaf >= storeConfig.freeShippingThresholdXaf;
  const deliveryFeeXaf = isFreeShipping ? 0 : baseDeliveryFee;
  const totalXaf = subtotalXaf + deliveryFeeXaf;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!effectiveCity) {
      setError("Veuillez sélectionner ou saisir votre ville de livraison.");
      return;
    }

    // Save customer info locally for next express order
    try {
      localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          deliveryAddress,
          selectedZoneCity,
        })
      );
    } catch {
      // ignore
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          deliveryCity: effectiveCity,
          deliveryAddress,
          paymentChoice: mustPayOnline ? "MOBILE_MONEY" : paymentChoice,
          notes,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            metalColor: item.metalColor || "",
            sizeSpec: item.sizeSpec || "",
            materialChoice: item.materialChoice || "",
            engravingText: item.engravingText || "",
            engravingFont: item.engravingFont || "",
            symbolChoice: item.symbolChoice || "",
            boxOption: item.boxOption || "",
            customNotes: item.customNotes || "",
            customValues: item.customValues || undefined,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de la validation de votre commande.");
        return;
      }

      trackPurchase({
        reference: data.order.reference,
        totalXaf: data.order.totalXaf,
        items: data.order.items,
      });
      clearCart();

      if (data.requiresOnlinePayment) {
        router.push(`/payer/${encodeURIComponent(data.order.reference)}`);
        return;
      }

      setConfirmedOrder(data.order);
      setConfirmedEstRange(data.estimatedDeliveryRange || null);
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!mounted) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16">
        <p className="text-sm text-gray-500">Chargement...</p>
      </div>
    );
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 text-center shadow-sm space-y-5">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase">
              COMMANDE CONFIRMÉE • REÇU CLIENT
            </p>
            <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
              Merci {confirmedOrder.customerName}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              Merci {confirmedOrder.customerName}, votre commande n°{" "}
              <span className="font-mono font-bold text-gray-900">{confirmedOrder.reference}</span>{" "}
              est enregistrée. Nous vous écrivons sur WhatsApp pour valider les détails.
            </p>
          </div>

          <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 text-left text-xs space-y-2.5">
            <div className="flex justify-between">
              <span className="text-gray-500">Référence</span>
              <span className="font-mono font-bold text-gray-900">{confirmedOrder.reference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Adresse de livraison</span>
              <span className="font-medium text-gray-900 text-right">
                {confirmedOrder.deliveryCity}, {confirmedOrder.deliveryAddress}
              </span>
            </div>
            {confirmedEstRange && (
              <div className="flex justify-between">
                <span className="text-gray-500">Livraison estimée</span>
                <span className="font-semibold text-[#b58b38]">{confirmedEstRange}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Frais de livraison</span>
              <span className="font-medium text-gray-900">
                {confirmedOrder.deliveryFeeXaf === 0
                  ? "Offerte"
                  : formatXaf(confirmedOrder.deliveryFeeXaf)}
              </span>
            </div>
            <div className="border-t border-gray-200 pt-2 space-y-1">
              {confirmedOrder.items.map((it) => (
                <div key={it.id} className="flex justify-between text-[11px] text-gray-700">
                  <span>
                    {it.quantity}x {it.productName}
                    {it.engravingText ? ` (Gravure: ${it.engravingText})` : ""}
                  </span>
                  <span className="font-mono">{formatXaf(it.unitPriceXaf * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="text-gray-900 font-bold">Total à régler</span>
              <span className="text-sm font-bold text-[#b58b38]">
                {formatXaf(confirmedOrder.totalXaf)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-3 rounded-lg transition cursor-pointer"
            >
              <Printer className="w-4 h-4" strokeWidth={1.75} />
              <span>Télécharger / Imprimer mon reçu</span>
            </button>
            <Link
              href={`/payer/${encodeURIComponent(confirmedOrder.reference)}`}
              className="inline-flex items-center justify-center gap-2 bg-[#faf8f5] border border-[#e8d6ad] hover:border-black text-gray-900 text-xs font-semibold px-4 py-3 rounded-lg transition"
            >
              <Smartphone className="w-4 h-4 text-[#b58b38]" />
              <span>Payer par Mobile Money</span>
            </Link>
            <Link
              href={`/suivi?ref=${encodeURIComponent(confirmedOrder.reference)}`}
              className="inline-flex items-center justify-center gap-2 border border-gray-300 hover:border-black text-gray-900 text-xs font-medium px-4 py-3 rounded-lg transition"
            >
              <Search className="w-4 h-4" strokeWidth={1.75} />
              <span>Suivre ma commande</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-serif-title text-2xl font-bold text-gray-900">Votre panier est vide</h1>
        <p className="text-sm text-gray-600 mt-2">
          Ajoutez un bijou à votre panier avant de finaliser votre commande.
        </p>
        <Link
          href="/catalogue"
          className="inline-block mt-6 bg-black text-white text-xs font-medium px-6 py-3 rounded-lg"
        >
          Explorer le catalogue
        </Link>
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(
    0,
    storeConfig.freeShippingThresholdXaf - subtotalXaf
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-6">
        <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1">
          COMMANDE EXPRESS • 1 ÉCRAN SANS COMPTE
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Livraison &amp; Règlement
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 sm:p-7 space-y-5"
        >
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Nom complet *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ex. Jean-Paul Ndiaye"
                className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Téléphone (SMS de suivi) *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ex. 699 00 00 00"
                className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Ville de livraison *
              </label>
              <select
                value={selectedZoneCity}
                onChange={(e) => setSelectedZoneCity(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
              >
                {storeConfig.zones.map((z) => (
                  <option key={z.id} value={z.city}>
                    {z.city} — {formatXaf(z.feeXaf)} ({z.minDays}-{z.maxDays} j)
                  </option>
                ))}
                <option value="__OTHER__">Autre ville / Expédition régionale</option>
              </select>
              {selectedZoneCity === "__OTHER__" && (
                <input
                  type="text"
                  required
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="Précisez votre ville"
                  className="mt-2 w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Quartier / Repère de livraison *
              </label>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Ex. Bonapriso, Rue Toyota..."
                className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="pt-2 border-t border-gray-100 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Mode de règlement
            </p>
            {mustPayOnline && (
              <p className="text-[11px] text-[#9b7424] bg-[#fcf6e8] border border-[#e8d6ad] rounded-lg px-3 py-2">
                Votre panier contient une pièce gravée sur mesure : un acompte Mobile Money (
                {storeConfig.engravingDepositPercent}%) sécurise la mise en gravure atelier.
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentChoice("MOBILE_MONEY")}
                className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                  paymentChoice === "MOBILE_MONEY"
                    ? "bg-[#141414] text-white border-[#141414]"
                    : "bg-[#faf8f5] text-gray-900 border-gray-200 hover:border-black"
                }`}
              >
                <Smartphone
                  className={`w-4 h-4 mb-1.5 ${
                    paymentChoice === "MOBILE_MONEY" ? "text-[#d7aa52]" : "text-[#b58b38]"
                  }`}
                />
                <p className="text-xs font-bold">Orange Money / MTN MoMo</p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    paymentChoice === "MOBILE_MONEY" ? "text-neutral-300" : "text-gray-500"
                  }`}
                >
                  Traitement prioritaire • Code marchand + ID transaction
                </p>
              </button>

              <button
                type="button"
                disabled={mustPayOnline}
                onClick={() => setPaymentChoice("CASH_ON_DELIVERY")}
                className={`p-4 rounded-xl border text-left transition ${
                  mustPayOnline
                    ? "opacity-40 cursor-not-allowed bg-gray-50 border-gray-200"
                    : paymentChoice === "CASH_ON_DELIVERY"
                    ? "bg-[#141414] text-white border-[#141414] cursor-pointer"
                    : "bg-[#faf8f5] text-gray-900 border-gray-200 hover:border-black cursor-pointer"
                }`}
              >
                <Wallet
                  className={`w-4 h-4 mb-1.5 ${
                    paymentChoice === "CASH_ON_DELIVERY" ? "text-[#d7aa52]" : "text-[#b58b38]"
                  }`}
                />
                <p className="text-xs font-bold">Paiement à la livraison</p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    paymentChoice === "CASH_ON_DELIVERY" ? "text-neutral-300" : "text-gray-500"
                  }`}
                >
                  Espèces ou Mobile Money à la remise du colis
                </p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                E-mail (optionnel — reçu)
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Instruction livreur (optionnel)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex. Appeler 15 min avant..."
                className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] bg-black hover:bg-neutral-800 disabled:opacity-50 text-white text-sm font-semibold py-3.5 rounded-xl transition cursor-pointer"
          >
            {submitting
              ? "Enregistrement..."
              : paymentChoice === "MOBILE_MONEY" || mustPayOnline
              ? `Continuer vers le paiement Mobile Money (${formatXaf(totalXaf)})`
              : `Confirmer ma commande (${formatXaf(totalXaf)})`}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 space-y-4 h-fit">
          <h2 className="font-serif-title text-lg font-bold text-gray-900">
            Récapitulatif ({items.length})
          </h2>

          <ul className="divide-y divide-gray-100 text-xs">
            {items.map((item) => (
              <li key={item.key} className="py-3 flex gap-3">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  width={52}
                  height={52}
                  className="w-13 h-13 rounded-lg object-cover bg-gray-50 border border-gray-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{item.name}</p>
                  <p className="text-[11px] text-gray-500">
                    Qté {item.quantity}
                    {item.metalColor ? ` • ${item.metalColor.split(" (+")[0]}` : ""}
                    {item.sizeSpec ? ` • ${item.sizeSpec}` : ""}
                  </p>
                  {item.engravingText && (
                    <p className="text-[11px] text-[#b58b38] font-medium">
                      Gravure : « {item.engravingText} »
                    </p>
                  )}
                  {item.estimatedDeliveryLabel && (
                    <p className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-[#b58b38]" />
                      {item.estimatedDeliveryLabel}
                    </p>
                  )}
                </div>
                <span className="font-bold text-gray-900 shrink-0">
                  {formatXaf((item.priceXaf + (item.extraFeeXaf || 0)) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-gray-200 pt-3 space-y-2 text-xs">
            <div className="flex justify-between text-gray-600">
              <span>Sous-total</span>
              <span className="font-semibold text-gray-900">{formatXaf(subtotalXaf)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Livraison ({effectiveCity || "Standard"})</span>
              <span className="font-semibold text-gray-900">
                {deliveryFeeXaf === 0 ? "Offerte" : formatXaf(deliveryFeeXaf)}
              </span>
            </div>
            {remainingForFreeShipping > 0 && storeConfig.freeShippingThresholdXaf > 0 && (
              <p className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                Plus que {formatXaf(remainingForFreeShipping)} pour la livraison offerte !
              </p>
            )}
            <div className="flex justify-between pt-2 border-t border-gray-200 text-sm font-bold text-gray-900">
              <span>Total</span>
              <span className="text-[#b58b38]">{formatXaf(totalXaf)}</span>
            </div>
          </div>

          <div className="pt-2 space-y-1.5 text-[11px] text-gray-500">
            <p className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#c59a3f]" />
              <span>Suivi en direct par SMS sans attente</span>
            </p>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#c59a3f]" />
              <span>Qualité atelier contrôlée avant expédition</span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

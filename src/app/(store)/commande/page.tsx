"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, Truck, Phone, ShieldCheck, Search } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { buildWhatsAppLink, formatXaf } from "@/lib/utils";
import { trackPurchase } from "@/lib/analytics";

interface CreatedOrder {
  reference: string;
  customerName: string;
  deliveryCity: string;
  deliveryAddress: string;
  subtotalXaf: number;
  deliveryFeeXaf: number;
  totalXaf: number;
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPriceXaf: number;
    engravingText: string | null;
  }[];
}

interface DeliveryZoneItem {
  id: string;
  city: string;
  feeXaf: number;
  estimatedDelay: string;
}

interface PublicStoreConfig {
  whatsappNumber: string;
  freeShippingThresholdXaf: number;
  defaultDeliveryFeeXaf: number;
  zones: DeliveryZoneItem[];
}

export default function CommandePage() {
  const { items, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [storeConfig, setStoreConfig] = useState<PublicStoreConfig>({
    whatsappNumber: "",
    freeShippingThresholdXaf: 40000,
    defaultDeliveryFeeXaf: 2500,
    zones: [],
  });

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [selectedZoneCity, setSelectedZoneCity] = useState("");
  const [customCity, setCustomCity] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<CreatedOrder | null>(null);

  useEffect(() => {
    setMounted(true);
    fetch("/api/store-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setStoreConfig(data);
          if (data.zones?.length > 0) {
            setSelectedZoneCity(data.zones[0].city);
          }
        }
      })
      .catch(() => {});
  }, []);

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

  const unconfiguredItems = items.filter(
    (item) =>
      item.isCustomizable &&
      (!item.metalColor?.trim() || !item.sizeSpec?.trim() || !item.materialChoice?.trim())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (unconfiguredItems.length > 0) {
      setError(
        `Veuillez finaliser la personnalisation de « ${unconfiguredItems[0].name} » (coloration, taille et matière) avant de valider la commande.`
      );
      return;
    }

    if (!effectiveCity) {
      setError("Veuillez sélectionner ou saisir votre ville de livraison.");
      return;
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
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de la validation de votre commande.");
        return;
      }

      setConfirmedOrder(data.order);
      trackPurchase({
        reference: data.order.reference,
        totalXaf: data.order.totalXaf,
        items: data.order.items,
      });
      clearCart();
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
    const waText = [
      `Bonjour Dollars Bijoux, je viens de passer la commande ${confirmedOrder.reference}.`,
      `Client : ${confirmedOrder.customerName}`,
      `Livraison : ${confirmedOrder.deliveryCity} - ${confirmedOrder.deliveryAddress}`,
      `Total à la livraison : ${formatXaf(confirmedOrder.totalXaf)}`,
      ...confirmedOrder.items.map(
        (it) =>
          `- ${it.quantity}x ${it.productName}${
            it.engravingText ? ` (Gravure: ${it.engravingText})` : ""
          }`
      ),
    ].join("\n");

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase">
            COMMANDE ENREGISTRÉE
          </p>
          <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900 mt-1">
            Merci {confirmedOrder.customerName}
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            Votre commande{" "}
            <span className="font-bold text-gray-900">{confirmedOrder.reference}</span> a bien été
            enregistrée en <strong>paiement à la livraison</strong>.
          </p>

          <div className="mt-6 bg-[#faf8f5] border border-gray-200 rounded-xl p-5 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500">Référence</span>
              <span className="font-mono font-bold text-gray-900">{confirmedOrder.reference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Adresse</span>
              <span className="font-medium text-gray-900">
                {confirmedOrder.deliveryCity}, {confirmedOrder.deliveryAddress}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Frais de livraison</span>
              <span className="font-medium text-gray-900">
                {confirmedOrder.deliveryFeeXaf === 0
                  ? "Offerte"
                  : formatXaf(confirmedOrder.deliveryFeeXaf)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="text-gray-700 font-semibold">Montant à régler au livreur</span>
              <span className="text-sm font-bold text-[#b58b38]">
                {formatXaf(confirmedOrder.totalXaf)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={buildWhatsAppLink(waText, storeConfig.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-medium px-5 py-3 rounded-lg transition"
            >
              <Phone className="w-4 h-4" strokeWidth={1.75} />
              <span>Confirmer sur WhatsApp</span>
            </a>
            <Link
              href={`/suivi?ref=${encodeURIComponent(confirmedOrder.reference)}`}
              className="inline-flex items-center justify-center gap-2 border border-gray-300 hover:border-black text-gray-900 text-xs font-medium px-5 py-3 rounded-lg transition"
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1">
          FINALISATION • PAIEMENT À LA LIVRAISON
        </p>
        <h1 className="font-serif-title text-3xl font-bold text-gray-900">
          Informations de livraison
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-5"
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
                Téléphone / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ex. +237 6XX XX XX XX"
                className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Ville / Zone de livraison *
              </label>
              {storeConfig.zones.length > 0 ? (
                <select
                  value={selectedZoneCity}
                  onChange={(e) => setSelectedZoneCity(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
                >
                  {storeConfig.zones.map((z) => (
                    <option key={z.id} value={z.city}>
                      {z.city} — {isFreeShipping ? "Offerte" : formatXaf(z.feeXaf)} ({z.estimatedDelay})
                    </option>
                  ))}
                  <option value="__OTHER__">Autre ville...</option>
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={customCity}
                  onChange={(e) => setCustomCity(e.target.value)}
                  placeholder="Ex. Douala, Yaoundé..."
                  className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Adresse e-mail (reçu &amp; suivi)
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>

          {selectedZoneCity === "__OTHER__" && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Précisez votre ville *
              </label>
              <input
                type="text"
                required
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                placeholder="Nom de votre ville"
                className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Quartier, repère ou adresse précise *
            </label>
            <input
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Ex. Bonapriso, rue des Palmiers, près de..."
              className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Instructions complémentaires (optionnel)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Créneau de livraison souhaité, précisions d'accès..."
              className="w-full text-sm px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>

          <div className="bg-[#faf8f5] border border-[#e8d6ad] rounded-xl p-4 flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#b58b38] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <p className="text-xs font-bold text-gray-900">
                Mode de règlement : Paiement à la livraison
              </p>
              <p className="text-xs text-gray-600 mt-0.5">
                Aucun paiement en ligne requis. Le règlement en FCFA s&apos;effectue à réception.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-black hover:bg-neutral-800 text-white text-sm font-medium py-3.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? "Validation en cours..."
              : `Confirmer la commande (${formatXaf(totalXaf)})`}
          </button>
        </form>

        <aside className="bg-[#faf8f5] border border-gray-200 rounded-xl p-6 h-fit space-y-4">
          <h2 className="font-serif-title text-lg font-bold text-gray-900">Votre sélection</h2>

          {storeConfig.freeShippingThresholdXaf > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-3 text-[11px]">
              {isFreeShipping ? (
                <p className="font-semibold text-emerald-700">
                  Félicitations ! La livraison est offerte sur cette commande.
                </p>
              ) : (
                <p className="text-gray-600">
                  Plus que <strong className="text-gray-900">{formatXaf(remainingForFreeShipping)}</strong>{" "}
                  pour bénéficier de la <strong>livraison offerte</strong>.
                </p>
              )}
            </div>
          )}

          <ul className="divide-y divide-gray-200">
            {items.map((item) => (
              <li key={item.key} className="py-3 flex gap-3">
                <div className="w-14 h-14 bg-white border border-gray-200 rounded overflow-hidden shrink-0">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    width={56}
                    height={56}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 text-xs">
                  <p className="font-semibold text-gray-900 line-clamp-1">{item.name}</p>
                  <p className="text-gray-500">Qté : {item.quantity}</p>
                  {item.metalColor && (
                    <p className="text-gray-600 truncate">
                      {item.metalColor} • {item.sizeSpec} • {item.materialChoice}
                    </p>
                  )}
                  {item.engravingText && (
                    <p className="text-[#9b7424] truncate">Gravure : {item.engravingText}</p>
                  )}
                  {item.extraFeeXaf ? (
                    <p className="text-[11px] text-gray-500">
                      Option écrin : +{formatXaf(item.extraFeeXaf)}
                    </p>
                  ) : null}
                  {item.isCustomizable &&
                    (!item.metalColor || !item.sizeSpec || !item.materialChoice) && (
                      <Link
                        href={`/bijoux/${item.slug}#personnalisation`}
                        className="inline-block mt-1 text-[11px] font-semibold text-red-600 underline"
                      >
                        Personnalisation incomplète — Configurer →
                      </Link>
                    )}
                  <p className="font-bold text-[#b58b38] mt-0.5">
                    {formatXaf((item.priceXaf + (item.extraFeeXaf || 0)) * item.quantity)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-gray-200 space-y-1.5 text-xs">
            <div className="flex justify-between text-gray-600">
              <span>Sous-total bijoux</span>
              <span className="font-medium text-gray-900">{formatXaf(subtotalXaf)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Livraison ({effectiveCity || "Standard"})</span>
              <span className={`font-medium ${isFreeShipping ? "text-emerald-700" : "text-gray-900"}`}>
                {isFreeShipping ? "Offerte" : formatXaf(deliveryFeeXaf)}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline">
            <span className="text-sm font-semibold text-gray-900">Total à la livraison</span>
            <span className="text-lg font-bold text-[#b58b38]">{formatXaf(totalXaf)}</span>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-gray-500 pt-1">
            <ShieldCheck className="w-4 h-4 text-[#c59a3f] shrink-0" strokeWidth={1.75} />
            <span>Contrôle qualité atelier avant expédition.</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

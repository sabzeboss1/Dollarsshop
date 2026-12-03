"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save } from "lucide-react";
import { formatXaf } from "@/lib/utils";
import { parseOptionModifier } from "@/lib/pricing";

interface ProductOption {
  id: string;
  name: string;
  sku: string;
  priceXaf: number;
  stockQty: number;
  metalColors: string[];
  availableSizes: string[];
  materialOptions: string[];
}

export function ManualOrderFormClient({
  products,
  zones,
}: {
  products: ProductOption[];
  zones: { city: string; feeXaf: number }[];
}) {
  const router = useRouter();
  const [source, setSource] = useState("WHATSAPP");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryCity, setDeliveryCity] = useState(zones[0]?.city || "Douala");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryFeeXaf, setDeliveryFeeXaf] = useState(zones[0]?.feeXaf ?? 1500);
  const [discountXaf, setDiscountXaf] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState("A_ENCAISSER");
  const [collectedMethod, setCollectedMethod] = useState("ESPECES");
  const [amountPaidXaf, setAmountPaidXaf] = useState(0);
  const [courierName, setCourierName] = useState("");
  const [courierPhone, setCourierPhone] = useState("");
  const [notes, setNotes] = useState("");

  const firstProd = products[0];
  const [lines, setLines] = useState([
    {
      productId: firstProd?.id || "",
      quantity: 1,
      metalColor: firstProd?.metalColors[0] || "Or Jaune 18K",
      sizeSpec: firstProd?.availableSizes[0] || "Standard",
      materialChoice: firstProd?.materialOptions[0] || "Acier 316L Inaltérable",
      engravingText: "",
    },
  ]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addLine = () => {
    if (!firstProd) return;
    setLines((prev) => [
      ...prev,
      {
        productId: firstProd.id,
        quantity: 1,
        metalColor: firstProd.metalColors[0] || "Or Jaune 18K",
        sizeSpec: firstProd.availableSizes[0] || "Standard",
        materialChoice: firstProd.materialOptions[0] || "Acier 316L Inaltérable",
        engravingText: "",
      },
    ]);
  };

  const subtotal = lines.reduce((sum, l) => {
    const p = products.find((x) => x.id === l.productId);
    if (!p) return sum;
    const extra =
      parseOptionModifier(l.metalColor).extraXaf + parseOptionModifier(l.materialChoice).extraXaf;
    return sum + (p.priceXaf + extra) * l.quantity;
  }, 0);

  const total = Math.max(0, subtotal - Number(discountXaf || 0) + Number(deliveryFeeXaf || 0));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          customerName,
          customerPhone,
          deliveryCity,
          deliveryAddress: deliveryAddress || "Vente directe / WhatsApp",
          deliveryFeeXaf: Number(deliveryFeeXaf),
          discountXaf: Number(discountXaf),
          paymentStatus,
          collectedMethod,
          amountPaidXaf: Number(amountPaidXaf),
          courierName,
          courierPhone,
          notes,
          items: lines,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur de création.");
        return;
      }
      router.push("/admin/commandes");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Channel & Client */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <h2 className="font-serif-title text-lg font-bold text-gray-900">
          Canal de vente &amp; Client
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Canal d&apos;origine *</label>
            <select
              value={source}
              onChange={(e) => {
                const val = e.target.value;
                setSource(val);
                if (val === "BOUTIQUE") {
                  setDeliveryFeeXaf(0);
                  setDeliveryAddress("Retrait en boutique");
                  setPaymentStatus("VERSE_CAISSE");
                }
              }}
              className="w-full text-xs px-3 py-2.5 border border-gray-300 rounded-lg bg-white"
            >
              <option value="WHATSAPP">WhatsApp</option>
              <option value="BOUTIQUE">Vente en Boutique / Atelier</option>
              <option value="INSTAGRAM">Instagram / Facebook</option>
              <option value="TELEPHONE">Appel Téléphonique</option>
              <option value="SITE_WEB">Site Web</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Nom du client *</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nom complet"
              className="w-full text-xs px-3 py-2.5 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Téléphone / WhatsApp *</label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+237 6XX..."
              className="w-full text-xs px-3 py-2.5 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Ville</label>
            <input
              type="text"
              value={deliveryCity}
              onChange={(e) => setDeliveryCity(e.target.value)}
              className="w-full text-xs px-3 py-2.5 border border-gray-300 rounded-lg"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">Quartier / Lieu de livraison</label>
            <input
              type="text"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Bonapriso, Bastos, ou Retrait boutique..."
              className="w-full text-xs px-3 py-2.5 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Articles */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-title text-lg font-bold text-gray-900">Bijoux commandés</h2>
          <button
            type="button"
            onClick={addLine}
            className="inline-flex items-center gap-1.5 text-xs font-semibold border border-gray-300 hover:border-black px-3 py-1.5 rounded-lg cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter un bijou</span>
          </button>
        </div>

        {lines.map((line, idx) => {
          const prod = products.find((p) => p.id === line.productId) || firstProd;
          return (
            <div key={idx} className="bg-[#faf8f5] border border-gray-200 rounded-lg p-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-3">
                  <label className="block font-semibold text-gray-700 mb-1">Bijou</label>
                  <select
                    value={line.productId}
                    onChange={(e) => {
                      const nextP = products.find((p) => p.id === e.target.value);
                      setLines((prev) =>
                        prev.map((l, i) =>
                          i === idx
                            ? {
                                ...l,
                                productId: e.target.value,
                                metalColor: nextP?.metalColors[0] || l.metalColor,
                                sizeSpec: nextP?.availableSizes[0] || l.sizeSpec,
                                materialChoice: nextP?.materialOptions[0] || l.materialChoice,
                              }
                            : l
                        )
                      );
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatXaf(p.priceXaf)} (Stock: {p.stockQty})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block font-semibold text-gray-700 mb-1">Qté</label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={line.quantity}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, quantity: Number(e.target.value) } : l))
                        )
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    />
                  </div>
                  {lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-2 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <select
                  value={line.metalColor}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, metalColor: e.target.value } : l))
                    )
                  }
                  className="px-2.5 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  {(prod?.metalColors.length ? prod.metalColors : ["Or Jaune 18K", "Argent"]).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <select
                  value={line.sizeSpec}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, sizeSpec: e.target.value } : l))
                    )
                  }
                  className="px-2.5 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  {(prod?.availableSizes.length ? prod.availableSizes : ["Standard"]).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>

                <select
                  value={line.materialChoice}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, materialChoice: e.target.value } : l))
                    )
                  }
                  className="px-2.5 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  {(prod?.materialOptions.length ? prod.materialOptions : ["Acier 316L"]).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={line.engravingText}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, engravingText: e.target.value } : l))
                    )
                  }
                  placeholder="Gravure (optionnel)"
                  className="px-2.5 py-2 border border-gray-300 rounded-lg bg-white"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment, Courier & Totals */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <h2 className="font-serif-title text-lg font-bold text-gray-900">
          Livreur &amp; Encaissement
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Frais livraison (FCFA)</label>
            <input
              type="number"
              min={0}
              value={deliveryFeeXaf}
              onChange={(e) => setDeliveryFeeXaf(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Remise commerciale (FCFA)</label>
            <input
              type="number"
              min={0}
              value={discountXaf}
              onChange={(e) => setDiscountXaf(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Statut encaissement</label>
            <select
              value={paymentStatus}
              onChange={(e) => {
                setPaymentStatus(e.target.value);
                if (e.target.value === "VERSE_CAISSE" || e.target.value === "ENCAISSE_LIVREUR") {
                  setAmountPaidXaf(total);
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
            >
              <option value="A_ENCAISSER">À encaisser à la livraison</option>
              <option value="ACOMPTE_RECU">Acompte reçu</option>
              <option value="ENCAISSE_LIVREUR">Encaissé par le livreur</option>
              <option value="VERSE_CAISSE">Encaissé &amp; versé en caisse</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Mode encaissé</label>
            <select
              value={collectedMethod}
              onChange={(e) => setCollectedMethod(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
            >
              <option value="ESPECES">Espèces</option>
              <option value="ORANGE_MONEY">Orange Money</option>
              <option value="MTN_MOMO">MTN MoMo</option>
              <option value="VIREMENT">Virement</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Montant déjà reçu (FCFA)</label>
            <input
              type="number"
              min={0}
              value={amountPaidXaf}
              onChange={(e) => setAmountPaidXaf(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Livreur assigné</label>
            <input
              type="text"
              value={courierName}
              onChange={(e) => setCourierName(e.target.value)}
              placeholder="Nom du coursier"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Téléphone livreur</label>
            <input
              type="tel"
              value={courierPhone}
              onChange={(e) => setCourierPhone(e.target.value)}
              placeholder="6XX XX XX XX"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes internes / consignes atelier..."
          className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg"
        />

        <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-500">Total net commande :</span>
            <p className="text-xl font-bold text-[#b58b38]">{formatXaf(total)}</p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-6 py-3 rounded-lg cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Création..." : "Enregistrer la vente & décrémenter le stock"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}

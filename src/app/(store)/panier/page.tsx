"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, Plus, Minus, ShoppingBag, Truck } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { formatXaf } from "@/lib/utils";

export default function PanierPage() {
  const { items, updateQty, removeItem, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <p className="text-sm text-gray-500">Chargement du panier...</p>
      </div>
    );
  }

  const totalXaf = items.reduce(
    (acc, item) => acc + (item.priceXaf + (item.extraFeeXaf || 0)) * item.quantity,
    0
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
        <div>
          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1">
            COMMANDE PARTICULIER
          </p>
          <h1 className="font-serif-title text-3xl font-bold text-gray-900">Votre panier</h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs text-gray-500 hover:text-red-600 transition cursor-pointer"
          >
            Vider le panier
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[#c59a3f] mx-auto mb-4">
            <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h2 className="font-serif-title text-xl font-bold text-gray-900">
            Votre panier est vide.
          </h2>
          <p className="text-xs text-gray-600 mt-1">
            Et si on commençait par une chaîne à votre prénom ?
          </p>
          <Link
            href="/catalogue"
            className="inline-block mt-6 bg-black hover:bg-neutral-800 text-white text-xs font-medium px-6 py-3 rounded-lg transition"
          >
            Explorer le catalogue
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl divide-y divide-gray-200">
            {items.map((item) => (
              <div key={item.key} className="p-5 flex gap-4 sm:gap-6 items-center">
                <Link
                  href={`/bijoux/${item.slug}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    width={96}
                    height={96}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/bijoux/${item.slug}`}
                    className="text-sm sm:text-base font-semibold text-gray-900 hover:text-[#b58b38]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#b58b38] font-bold mt-0.5">
                    {formatXaf(item.priceXaf)} / pièce
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {item.metalColor && (
                      <span className="text-[11px] bg-[#faf8f5] border border-gray-200 px-2 py-0.5 rounded text-gray-700">
                        {item.metalColor}
                      </span>
                    )}
                    {item.sizeSpec && (
                      <span className="text-[11px] bg-[#faf8f5] border border-gray-200 px-2 py-0.5 rounded text-gray-700">
                        {item.sizeSpec}
                      </span>
                    )}
                    {item.materialChoice && (
                      <span className="text-[11px] bg-[#faf8f5] border border-gray-200 px-2 py-0.5 rounded text-gray-700">
                        {item.materialChoice}
                      </span>
                    )}
                    {item.engravingText && (
                      <span className="text-[11px] bg-[#fcf6e8] border border-[#e8d6ad] px-2 py-0.5 rounded text-[#9b7424]">
                        Gravure : {item.engravingText}
                      </span>
                    )}
                    {item.symbolChoice && (
                      <span className="text-[11px] bg-[#faf8f5] border border-gray-200 px-2 py-0.5 rounded text-gray-700">
                        {item.symbolChoice}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-4">
                    <div className="inline-flex items-center border border-gray-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.quantity - 1)}
                        className="p-2 text-gray-600 hover:text-black cursor-pointer"
                        aria-label="Retirer 1"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.quantity + 1)}
                        className="p-2 text-gray-600 hover:text-black cursor-pointer"
                        aria-label="Ajouter 1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-sm font-bold text-gray-900">
                        {formatXaf((item.priceXaf + (item.extraFeeXaf || 0)) * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="text-gray-400 hover:text-red-600 cursor-pointer"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="bg-[#faf8f5] border border-gray-200 rounded-xl p-6 h-fit space-y-5">
            <h2 className="font-serif-title text-xl font-bold text-gray-900">Récapitulatif</h2>
            <div className="space-y-2 text-sm border-b border-gray-200 pb-4">
              <div className="flex justify-between text-gray-600">
                <span>Articles ({items.reduce((a, b) => a + b.quantity, 0)})</span>
                <span>{formatXaf(totalXaf)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Mode de règlement</span>
                <span className="font-medium text-gray-900">À la livraison</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-sm font-semibold text-gray-900">Total à payer</span>
              <span className="text-xl font-bold text-[#b58b38]">{formatXaf(totalXaf)}</span>
            </div>

            <Link
              href="/commande"
              className="block w-full text-center bg-black hover:bg-neutral-800 text-white text-sm font-medium py-3.5 rounded-lg transition"
            >
              Finaliser la commande
            </Link>

            <div className="flex items-start gap-2.5 text-xs text-gray-600 pt-1 leading-relaxed">
              <Truck className="w-4 h-4 text-[#c59a3f] shrink-0 mt-0.5" strokeWidth={1.75} />
              <span>
                Relisez bien le texte à graver : une fois la fabrication lancée, il ne peut plus
                être modifié. Pour un bijou personnalisé, 70 % du prix est à payer maintenant.
              </span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

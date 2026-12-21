"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { formatXaf } from "@/lib/utils";

export function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, updateQty, removeItem } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isDrawerOpen) return null;

  const totalXaf = items.reduce(
    (sum, item) => sum + (item.priceXaf + (item.extraFeeXaf || 0)) * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col z-10 border-l border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="font-serif-title text-lg font-bold text-gray-900">Votre panier</h2>
            <p className="text-xs text-gray-500">Paiement à la livraison • XAF (FCFA)</p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-2 rounded-lg text-gray-500 hover:text-black hover:bg-gray-100 transition cursor-pointer"
            aria-label="Fermer le panier"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 rounded-full bg-[#faf8f5] border border-gray-200 flex items-center justify-center text-[#c59a3f] mb-4">
              <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <p className="text-sm font-semibold text-gray-900">Votre panier est vide.</p>
            <p className="text-xs text-gray-500 mt-1 max-w-xs">
              Et si on commençait par une chaîne à votre prénom ?
            </p>
            <Link
              href="/catalogue"
              onClick={closeDrawer}
              className="mt-5 inline-flex items-center justify-center bg-black hover:bg-neutral-800 text-white text-xs font-medium px-5 py-2.5 rounded-lg transition"
            >
              Explorer le catalogue
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-gray-100">
              {items.map((item) => (
                <div key={item.key} className="py-4 flex gap-4">
                  <Link
                    href={`/bijoux/${item.slug}`}
                    onClick={closeDrawer}
                    className="w-20 h-20 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      width={80}
                      height={80}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/bijoux/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-sm font-medium text-gray-900 hover:text-[#b58b38] line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="text-gray-400 hover:text-red-600 transition cursor-pointer"
                        aria-label="Retirer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>

                    {(item.metalColor || item.sizeSpec || item.materialChoice || item.engravingText || item.symbolChoice || item.boxOption) && (
                      <div className="mt-1.5 space-y-0.5 text-[11px] text-gray-500">
                        {item.metalColor && (
                          <p>
                            Métal : <span className="font-medium text-gray-800">{item.metalColor}</span>
                          </p>
                        )}
                        {item.sizeSpec && (
                          <p>
                            Taille : <span className="font-medium text-gray-800">{item.sizeSpec}</span>
                          </p>
                        )}
                        {item.materialChoice && (
                          <p>
                            Matière : <span className="font-medium text-gray-800">{item.materialChoice}</span>
                          </p>
                        )}
                        {item.engravingText && (
                          <p>
                            Gravure : <span className="font-medium text-gray-800">{item.engravingText}</span>
                          </p>
                        )}
                        {item.symbolChoice && (
                          <p>
                            Symbole : <span className="font-medium text-gray-800">{item.symbolChoice}</span>
                          </p>
                        )}
                        {item.boxOption && (
                          <p>
                            Écrin : <span className="font-medium text-gray-800">{item.boxOption}</span>
                          </p>
                        )}
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-gray-200 rounded-md">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.quantity - 1)}
                          className="p-1.5 text-gray-600 hover:text-black cursor-pointer"
                          aria-label="Diminuer la quantité"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-gray-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.quantity + 1)}
                          className="p-1.5 text-gray-600 hover:text-black cursor-pointer"
                          aria-label="Augmenter la quantité"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-[#b58b38]">
                        {formatXaf((item.priceXaf + (item.extraFeeXaf || 0)) * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 px-6 py-5 bg-[#faf8f5] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total estimé</span>
                <span className="text-lg font-bold text-gray-900">{formatXaf(totalXaf)}</span>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                Relisez bien le texte à graver : une fois la fabrication lancée, il ne peut plus
                être modifié. Pour un bijou personnalisé, 70 % du prix est à payer maintenant.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/panier"
                  onClick={closeDrawer}
                  className="text-center text-xs font-medium border border-gray-300 bg-white hover:border-black text-gray-800 py-2.5 rounded-lg transition"
                >
                  Voir le panier
                </Link>
                <Link
                  href="/commande"
                  onClick={closeDrawer}
                  className="text-center text-xs font-medium bg-black hover:bg-neutral-800 text-white py-2.5 rounded-lg transition"
                >
                  Commander
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

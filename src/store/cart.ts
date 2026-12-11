"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  priceXaf: number;
  extraFeeXaf?: number;
  imageUrl: string;
  quantity: number;
  isCustomizable?: boolean;
  metalColor?: string;
  sizeSpec?: string;
  materialChoice?: string;
  engravingText?: string;
  engravingFont?: string;
  symbolChoice?: string;
  boxOption?: string;
  customNotes?: string;
  customValues?: Record<string, string>;
  estimatedDeliveryLabel?: string;
}

interface CartState {
  items: CartItem[];
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "key">) => void;
  removeItem: (key: string) => void;
  updateQty: (key: string, quantity: number) => void;
  clearCart: () => void;
}

function makeItemKey(item: Omit<CartItem, "key">) {
  return [
    item.productId,
    item.metalColor || "",
    item.sizeSpec || "",
    item.materialChoice || "",
    item.engravingText || "",
    item.engravingFont || "",
    item.symbolChoice || "",
    item.boxOption || "",
    item.customNotes || "",
    item.customValues ? JSON.stringify(item.customValues) : "",
  ]
    .map((v) => v.trim())
    .join("::");
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isDrawerOpen: false,
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),
      addItem: (item) =>
        set((state) => {
          const key = makeItemKey(item);
          const existing = state.items.find((i) => i.key === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.key === key ? { ...i, quantity: i.quantity + item.quantity } : i
              ),
            };
          }
          return {
            items: [...state.items, { ...item, key }],
          };
        }),
      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((i) => i.key !== key),
        })),
      updateQty: (key, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.key !== key)
              : state.items.map((i) => (i.key === key ? { ...i, quantity } : i)),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "dollars-bijoux-cart-v2",
      partialize: (state) => ({ items: state.items }),
    }
  )
);

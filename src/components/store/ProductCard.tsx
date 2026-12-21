"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Package, Star } from "lucide-react";
import { formatXaf } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  badge: string | null;
  priceXaf: number;
  stockQty: number;
  stockLabel: string;
  isCustomizable?: boolean;
  isProfessionProduct?: boolean;
  defaultMetalColor?: string;
  defaultSizeSpec?: string;
  defaultMaterialChoice?: string;
  deliveryBadge?: string;
  shortDesc?: string;
  avgRating?: number | null;
  reviewCount?: number;
  imageUrl: string;
  imageAlt: string;
}

interface ProductCardProps {
  product: ProductCardData;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);

  const isInStock = product.stockQty > 0;
  const isCoffretLabel = product.stockLabel.toLowerCase().includes("coffret");
  const isDefaultStockLabel = product.stockLabel.toLowerCase() === "en stock";

  const buildCartPayload = () => ({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    priceXaf: product.priceXaf,
    extraFeeXaf: 0,
    imageUrl: product.imageUrl,
    quantity: 1,
    isCustomizable: Boolean(product.isCustomizable),
    metalColor: product.isCustomizable
      ? product.defaultMetalColor || "Or Jaune 18K"
      : undefined,
    sizeSpec: product.isCustomizable
      ? product.defaultSizeSpec || "Standard / Ajustable"
      : undefined,
    materialChoice: product.isCustomizable
      ? product.defaultMaterialChoice || "Acier 316L Inaltérable"
      : undefined,
  });

  const handleAddToCart = () => {
    if (!isInStock) return;
    if (product.isProfessionProduct) {
      router.push(`/bijoux/${product.slug}#commande-metier`);
      return;
    }
    addItem(buildCartPayload());
    openDrawer();
  };

  const handleOrderNow = () => {
    if (!isInStock) return;
    if (product.isProfessionProduct) {
      router.push(`/bijoux/${product.slug}#commande-metier`);
      return;
    }
    addItem(buildCartPayload());
    router.push("/commande");
  };

  return (
    <article
      className="product-card bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col p-2.5 sm:p-4 shadow-sm"
      data-purpose="product-item"
    >
      <Link
        href={`/bijoux/${product.slug}`}
        className="relative bg-gray-50 rounded-lg aspect-square mb-2.5 sm:mb-4 flex items-center justify-center p-1.5 sm:p-2 overflow-hidden group"
      >
        {product.badge && (
          <span className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 z-10 bg-white/95 border border-gray-200 text-[8px] sm:text-[9px] font-bold text-gray-700 uppercase px-1.5 py-0.5 rounded">
            {product.badge}
          </span>
        )}
        <Image
          src={product.imageUrl}
          alt={product.imageAlt}
          width={400}
          height={400}
          className="object-cover w-full h-full rounded group-hover:scale-[1.03] transition-transform duration-300"
        />
      </Link>

      <div className="flex-grow flex flex-col">
        <Link href={`/bijoux/${product.slug}`}>
          <h3 className="font-medium text-xs sm:text-sm text-gray-900 hover:text-[#b58b38] transition-colors line-clamp-1 mb-0.5 sm:mb-1">
            {product.name}
          </h3>
        </Link>

        {product.shortDesc && (
          <p className="hidden sm:block text-[11px] text-gray-500 line-clamp-2 leading-snug mb-1.5">
            {product.shortDesc}
          </p>
        )}

        {(product.avgRating || product.deliveryBadge) && (
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            {product.avgRating && (product.reviewCount ?? 0) > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-gray-700">
                <Star className="w-3 h-3 text-[#c59a3f]" fill="#c59a3f" strokeWidth={1.5} />
                <span>{product.avgRating.toFixed(1)}</span>
                <span className="text-gray-400">({product.reviewCount})</span>
              </span>
            )}
            {product.deliveryBadge && (
              <span className="text-[9px] font-semibold bg-[#faf8f5] border border-gray-200 text-gray-600 px-1.5 py-0.5 rounded">
                {product.deliveryBadge}
              </span>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs mt-0.5 mb-2 sm:mb-3">
          <span className="font-bold text-[#b58b38] text-xs sm:text-sm leading-tight">
            {product.isProfessionProduct ? (
              <>
                <span className="text-[9px] sm:text-[10px] font-medium text-gray-500 mr-1">Dès</span>
                {formatXaf(product.priceXaf)}
              </>
            ) : (
              formatXaf(product.priceXaf)
            )}
          </span>
          {!isInStock ? (
            <span className="text-[10px] sm:text-[11px] text-red-600 font-medium">Rupture</span>
          ) : product.isProfessionProduct ? (
            <span className="hidden sm:inline text-[11px] text-gray-600 font-medium">Sur mesure</span>
          ) : isDefaultStockLabel ? (
            <span className="flex items-center text-[10px] sm:text-[11px] text-emerald-600 gap-1 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="hidden sm:inline">En stock</span>
            </span>
          ) : isCoffretLabel ? (
            <span className="hidden sm:flex items-center text-[11px] text-gray-500 gap-1">
              <Package className="w-3 h-3 text-[#b58b38]" strokeWidth={1.75} />
              {product.stockLabel}
            </span>
          ) : (
            <span className="hidden sm:inline text-[11px] text-gray-500 font-medium">
              {product.stockLabel}
            </span>
          )}
        </div>

        {product.isProfessionProduct ? (
          <div className="mt-auto pt-1 sm:pt-2">
            <Link
              href={`/bijoux/${product.slug}#commande-metier`}
              className="block w-full text-center text-[10px] sm:text-[11px] bg-black hover:bg-neutral-800 text-white rounded py-1.5 sm:py-2 font-medium transition"
            >
              Configurer sur mesure →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 mt-auto pt-1 sm:pt-2">
            <button
              type="button"
              disabled={!isInStock}
              onClick={handleAddToCart}
              className="hidden sm:block text-[11px] border border-gray-300 hover:border-black rounded py-1.5 font-medium text-gray-800 transition disabled:opacity-40 cursor-pointer"
            >
              Ajouter au panier
            </button>
            <button
              type="button"
              disabled={!isInStock}
              onClick={handleOrderNow}
              className="text-[11px] bg-black hover:bg-neutral-800 text-white rounded py-1.5 font-medium transition disabled:opacity-40 cursor-pointer"
            >
              Commander
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

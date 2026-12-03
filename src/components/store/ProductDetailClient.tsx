"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Truck,
  ShieldCheck,
  Plus,
  Minus,
  Award,
  SlidersHorizontal,
  AlertCircle,
} from "lucide-react";
import { formatXaf } from "@/lib/utils";
import { computeFullCustomizationExtraFee } from "@/lib/pricing";
import { trackAddToCart, trackViewItem } from "@/lib/analytics";
import { useCartStore } from "@/store/cart";
import {
  ProductConfigurator,
  BOX_OPTIONS,
  FONT_OPTIONS,
  isEssentialCustomizationComplete,
  getMissingEssentialFields,
  type ProductCustomizationSelection,
} from "./ProductConfigurator";
import { ProfessionOrderConfigurator } from "./ProfessionOrderConfigurator";

interface ProductDetailClientProps {
  product: {
    id: string;
    name: string;
    slug: string;
    sku: string;
    badge: string | null;
    material: string;
    shortDesc: string;
    description: string;
    priceXaf: number;
    stockQty: number;
    stockLabel: string;
    isCustomizable: boolean;
    metalColors: string[];
    availableSizes: string[];
    materialOptions: string[];
    categoryName: string;
    categorySlug: string;
    professionName: string | null;
    professionSlug: string | null;
    images: { id: string; url: string; alt: string }[];
  };
  pricingConfig?: {
    velvetBoxFeeXaf: number;
    giftBoxFeeXaf: number;
    whatsappNumber?: string;
  };
}

export function ProductDetailClient({
  product,
  pricingConfig = { velvetBoxFeeXaf: 3000, giftBoxFeeXaf: 4500 },
}: ProductDetailClientProps) {
  const isProfessionMode = Boolean(product.professionSlug && product.professionName);
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    trackViewItem({
      id: product.sku || product.id,
      name: product.name,
      category: product.categoryName,
      priceXaf: product.priceXaf,
    });
  }, [product.id, product.sku, product.name, product.categoryName, product.priceXaf]);

  const [selection, setSelection] = useState<ProductCustomizationSelection>({
    metalColor: product.metalColors[0] || "Or Jaune 18K",
    sizeSpec: product.availableSizes[0] || "Standard / Ajustable",
    materialChoice: product.materialOptions[0] || "Acier 316L Inaltérable",
    engravingText: "",
    engravingFont: FONT_OPTIONS[0],
    symbolChoice: "",
    boxOption: BOX_OPTIONS[0],
    customNotes: "",
  });

  const images =
    product.images.length > 0
      ? product.images
      : [{ id: "default", url: "/images/demo/product-default.svg", alt: product.name }];
  const currentImg = images[activeImgIdx] || images[0];
  const isInStock = product.stockQty > 0;

  const customExtraFee =
    product.isCustomizable && !isProfessionMode
      ? computeFullCustomizationExtraFee({
          metalColor: selection.metalColor,
          materialChoice: selection.materialChoice,
          boxOption: selection.boxOption,
          velvetBoxFeeXaf: pricingConfig.velvetBoxFeeXaf,
          giftBoxFeeXaf: pricingConfig.giftBoxFeeXaf,
        })
      : 0;

  const effectiveUnitPrice = product.priceXaf + customExtraFee;

  const pushToCart = (redirectToCheckout = false) => {
    if (!isInStock) return;

    if (product.isCustomizable && !isEssentialCustomizationComplete(selection)) {
      const missing = getMissingEssentialFields(selection);
      setValidationError(
        `Personnalisation requise avant de commander — veuillez choisir : ${missing.join(", ")}.`
      );
      const el = document.getElementById("personnalisation");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    setValidationError(null);
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceXaf: product.priceXaf,
      extraFeeXaf: customExtraFee,
      imageUrl: images[0].url,
      quantity,
      isCustomizable: product.isCustomizable,
      metalColor: product.isCustomizable ? selection.metalColor : undefined,
      sizeSpec: product.isCustomizable ? selection.sizeSpec : undefined,
      materialChoice: product.isCustomizable ? selection.materialChoice : undefined,
      engravingText:
        product.isCustomizable && selection.engravingText.trim()
          ? selection.engravingText.trim()
          : undefined,
      engravingFont:
        product.isCustomizable && selection.engravingText.trim()
          ? selection.engravingFont
          : undefined,
      symbolChoice:
        product.isCustomizable && selection.symbolChoice ? selection.symbolChoice : undefined,
      boxOption: product.isCustomizable ? selection.boxOption : undefined,
      customNotes:
        product.isCustomizable && selection.customNotes.trim()
          ? selection.customNotes.trim()
          : undefined,
    });

    trackAddToCart({
      id: product.sku || product.id,
      name: product.name,
      priceXaf: effectiveUnitPrice,
      quantity,
    });

    if (redirectToCheckout) {
      router.push("/commande");
    } else {
      openDrawer();
    }
  };

  return (
    <div className="space-y-12">
      {/* Top 2-Column Jewelry Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-14 items-start">
        {/* Gallery */}
        <div className="space-y-3 sm:space-y-4">
          <div className="relative bg-[#faf8f5] border border-gray-200 rounded-xl aspect-[4/3] sm:aspect-square overflow-hidden flex items-center justify-center p-3 sm:p-4">
            {product.badge && (
              <span className="absolute top-4 left-4 z-10 bg-white border border-gray-200 text-[10px] font-bold text-gray-800 uppercase px-2.5 py-1 rounded">
                {product.badge}
              </span>
            )}
            <Image
              src={currentImg.url}
              alt={currentImg.alt}
              width={720}
              height={720}
              priority
              className="w-full h-full object-contain rounded-lg"
            />
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`aspect-square rounded-lg border overflow-hidden bg-gray-50 p-1 cursor-pointer transition ${
                    idx === activeImgIdx
                      ? "border-black ring-1 ring-black"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt}
                    width={140}
                    height={140}
                    className="w-full h-full object-cover rounded"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Essential Product Info */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#b58b38] mb-2">
            <Link href={`/categories/${product.categorySlug}`} className="hover:underline">
              {product.categoryName}
            </Link>
            {product.professionName && product.professionSlug && (
              <>
                <span className="text-gray-300">•</span>
                <Link href={`/metiers/${product.professionSlug}`} className="hover:underline">
                  {product.professionName}
                </Link>
              </>
            )}
          </div>

          <h1 className="font-serif-title text-2xl sm:text-4xl font-bold text-gray-900 leading-tight">
            {product.name}
          </h1>

          <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-gray-200">
            <div>
              {isProfessionMode && (
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  À partir de (Acier 316L)
                </span>
              )}
              <span className="text-2xl sm:text-3xl font-bold text-[#b58b38]">
                {formatXaf(effectiveUnitPrice)}
              </span>
              {customExtraFee > 0 && (
                <span className="block text-[11px] text-gray-500 mt-0.5">
                  Base {formatXaf(product.priceXaf)} + options {formatXaf(customExtraFee)}
                </span>
              )}
            </div>
            {isProfessionMode ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9b7424] bg-[#fcf6e8] border border-[#e8d6ad] px-2.5 py-1 rounded">
                Fabrication sur mesure • Bon à Graver
              </span>
            ) : isInStock ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                {product.stockLabel}
              </span>
            ) : (
              <span className="inline-flex items-center text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded">
                Rupture de stock
              </span>
            )}
            <span className="text-xs font-mono text-gray-500 ml-auto">Réf. {product.sku}</span>
          </div>

          <p className="mt-5 text-sm text-gray-600 leading-relaxed">{product.shortDesc}</p>

          {/* Key Specs Grid */}
          <dl className="mt-5 grid grid-cols-2 gap-3 bg-[#faf8f5] border border-[#f0eee9] rounded-xl p-4 text-xs">
            <div>
              <dt className="text-gray-500">Matière principale</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">{product.material}</dd>
            </div>
            <div>
              <dt className="text-gray-500">Mode de règlement</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">Paiement à la livraison</dd>
            </div>
            <div>
              <dt className="text-gray-500">Atelier &amp; Gravure</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">
                {isProfessionMode
                  ? "Gravure sur mesure"
                  : product.isCustomizable
                  ? "Gravure & options disponibles"
                  : "Finition atelier"}
              </dd>
            </div>
            <div>
              <dt className="text-gray-500">Expédition</dt>
              <dd className="font-semibold text-gray-900 mt-0.5">Rapide &amp; sécurisée</dd>
            </div>
          </dl>

          {/* Quantity + Direct Order Buttons (B2C) OR Profession Bespoke CTA */}
          {isProfessionMode ? (
            <div className="mt-6 space-y-3">
              <div className="bg-[#fcf6e8] border border-[#e8d6ad] rounded-xl p-4 text-xs text-gray-800 leading-relaxed">
                <strong className="text-gray-900">Commande dédiée Corps de Métier :</strong> cette
                pièce de distinction est gravée sur mesure (individuelle ou promotion) avec
                validation de votre <strong>Bon à Graver</strong> sur WhatsApp avant fabrication.
              </div>
              <a
                href="#commande-metier"
                className="block w-full text-center bg-black hover:bg-neutral-800 text-white text-sm font-semibold py-3.5 rounded-lg transition"
              >
                Configurer ma pièce sur mesure ↓
              </a>
            </div>
          ) : (
          <div className="mt-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-gray-700">Quantité</span>
                <div className="inline-flex items-center border border-gray-300 rounded-lg bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-gray-600 hover:text-black cursor-pointer"
                    aria-label="Diminuer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm font-semibold text-gray-900">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="p-2 text-gray-600 hover:text-black cursor-pointer"
                    aria-label="Augmenter"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {product.isCustomizable && (
                <a
                  href="#personnalisation"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b58b38] hover:underline"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>
                    Options &amp; gravure ({selection.metalColor.split(" (+")[0]}, {selection.sizeSpec}) ↓
                  </span>
                </a>
              )}
            </div>

            {validationError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>{validationError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                disabled={!isInStock}
                onClick={() => pushToCart(false)}
                className="w-full border border-gray-300 hover:border-black bg-white text-gray-900 text-sm font-medium py-3.5 rounded-lg transition disabled:opacity-40 cursor-pointer"
              >
                Ajouter au panier
              </button>
              <button
                type="button"
                disabled={!isInStock}
                onClick={() => pushToCart(true)}
                className="w-full bg-black hover:bg-neutral-800 text-white text-sm font-semibold py-3.5 rounded-lg transition disabled:opacity-40 cursor-pointer"
              >
                Commander maintenant
              </button>
            </div>
          </div>
          )}

          {/* Atelier Guarantees (Pure B2C — zero Corporate B2B mixing) */}
          <ul className="mt-6 pt-6 border-t border-gray-200 space-y-2.5 text-xs text-gray-600">
            <li className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#c59a3f] shrink-0" strokeWidth={1.75} />
              <span>Paiement à la livraison en FCFA — vérifiez votre pièce à réception.</span>
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#c59a3f] shrink-0" strokeWidth={1.75} />
              <span>Acier chirurgical 316L inaltérable, résistant à l&apos;eau et garanti atelier.</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Award className="w-4 h-4 text-[#c59a3f] shrink-0" strokeWidth={1.75} />
              <span>Finition soignée et écrin siglé Dollars Bijoux inclus avec chaque création.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* FULL-WIDTH CONFIGURATOR: Profession Bespoke 4-step vs B2C 3-step */}
      {isProfessionMode && product.professionSlug && product.professionName ? (
        <ProfessionOrderConfigurator
          professionSlug={product.professionSlug}
          professionName={product.professionName}
          productId={product.id}
          productName={product.name}
          productSku={product.sku}
          basePriceXaf={product.priceXaf}
          metalColors={product.metalColors}
          availableSizes={product.availableSizes}
          materialOptions={product.materialOptions}
          whatsappNumber={pricingConfig.whatsappNumber}
        />
      ) : product.isCustomizable ? (
        <ProductConfigurator
          sku={product.sku}
          productName={product.name}
          metalColors={product.metalColors}
          availableSizes={product.availableSizes}
          materialOptions={product.materialOptions}
          isInStock={isInStock}
          velvetBoxFeeXaf={pricingConfig.velvetBoxFeeXaf}
          giftBoxFeeXaf={pricingConfig.giftBoxFeeXaf}
          selection={selection}
          onChange={setSelection}
          validationError={validationError}
          onClearError={() => setValidationError(null)}
          onAddToCart={() => pushToCart(false)}
          onOrderNow={() => pushToCart(true)}
        />
      ) : null}

      {/* Editorial Description & SEO Rich Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 sm:p-8 space-y-4">
          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase">
            DESCRIPTION &amp; SAVOIR-FAIRE
          </p>
          <h2 className="font-serif-title text-2xl font-bold text-gray-900">
            À propos de {product.name}
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </section>

        <section className="bg-[#faf8f5] border border-gray-200 rounded-xl p-6 space-y-4">
          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase">
            FICHE TECHNIQUE
          </p>
          <h2 className="font-serif-title text-xl font-bold text-gray-900">Caractéristiques</h2>
          <dl className="divide-y divide-gray-200 text-xs">
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-gray-500">Référence (SKU)</dt>
              <dd className="font-mono font-semibold text-gray-900">{product.sku}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-gray-500">Catégorie</dt>
              <dd className="font-semibold text-gray-900">{product.categoryName}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-gray-500">Matière</dt>
              <dd className="font-semibold text-gray-900">{product.material}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-gray-500">Personnalisation</dt>
              <dd className="font-semibold text-gray-900 inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[#b58b38]" />
                {product.isCustomizable ? "Oui (Gravure & Finition)" : "Standard"}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-gray-500">Paiement</dt>
              <dd className="font-semibold text-gray-900">À la livraison (FCFA)</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}

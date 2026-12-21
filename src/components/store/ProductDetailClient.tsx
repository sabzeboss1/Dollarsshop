"use client";

import { useEffect, useMemo, useState } from "react";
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
  Ruler,
  Video,
  Sparkles,
  Upload,
  ChevronDown,
  Clock,
} from "lucide-react";
import { formatXaf, buildWhatsAppLink } from "@/lib/utils";
import { computeFullCustomizationExtraFee, formatOptionDisplay } from "@/lib/pricing";
import { trackAddToCart, trackViewItem } from "@/lib/analytics";
import { PRODUCT_QUICK_FAQ } from "@/lib/faq";
import {
  computeDeliveryEstimate,
  getFabricationLabel,
  type DeliveryDefaultsConfig,
} from "@/server/modules/delivery/delivery.service";
import { useCartStore } from "@/store/cart";
import {
  BOX_OPTIONS,
  FONT_OPTIONS,
  type ProductCustomizationSelection,
} from "./ProductConfigurator";
import { ProfessionOrderConfigurator } from "./ProfessionOrderConfigurator";
import { SizeGuideModal } from "./SizeGuideModal";
import { VideoModal } from "./VideoModal";
import { StockAlertBox } from "./StockAlertBox";

export interface ProductCustomFieldItem {
  id: string;
  label: string;
  fieldType: "TEXT_SHORT" | "TEXT_LONG" | "SELECT" | "DATE" | "IMAGE";
  required: boolean;
  maxLength: number | null;
  options: string[];
  extraFeeXaf: number;
  extraDays: number;
  helperText: string | null;
}

export interface ProductDeliveryZoneOption {
  city: string;
  feeXaf: number;
  minDays: number;
  maxDays: number;
}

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
    fabricationType: "PRET_A_EXPEDIER" | "GRAVURE_LASER" | "IMPRESSION" | "SUR_MESURE";
    productionMinDays: number;
    productionMaxDays: number;
    engravingExtraDays: number;
    videoUrl: string | null;
    videoDurationSec: number | null;
    measurementGuide: {
      title: string;
      description: string | null;
      videoUrl: string;
      durationSec: number;
    } | null;
    customFields: ProductCustomFieldItem[];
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
    deliveryDefaults?: DeliveryDefaultsConfig;
    zones?: ProductDeliveryZoneOption[];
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
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [measureVideoOpen, setMeasureVideoOpen] = useState(false);
  const [productVideoOpen, setProductVideoOpen] = useState(false);
  const [addedBanner, setAddedBanner] = useState(false);
  const [engravingOpen, setEngravingOpen] = useState(product.customFields.length > 0);
  const [uploadingFieldId, setUploadingFieldId] = useState<string | null>(null);

  const zones = pricingConfig.zones?.length
    ? pricingConfig.zones
    : [{ city: "Douala", feeXaf: 2000, minDays: 1, maxDays: 2 }];
  const [selectedCity, setSelectedCity] = useState(zones[0].city);

  const colorsList =
    product.metalColors.length > 0
      ? product.metalColors
      : ["Or Jaune 18K", "Argent / Acier Poli", "Or Rose", "Noir Brossé"];
  const sizesList =
    product.availableSizes.length > 0
      ? product.availableSizes
      : ["Standard / Ajustable", "Taille 54", "Taille 56", "Taille 58", "Taille 60", "Taille 62"];
  const materialsList =
    product.materialOptions.length > 0 ? product.materialOptions : [product.material];

  const [selection, setSelection] = useState<ProductCustomizationSelection>({
    metalColor: colorsList[0] || "Or Jaune 18K",
    sizeSpec: sizesList[0] || "Standard / Ajustable",
    materialChoice: materialsList[0] || product.material,
    engravingText: "",
    engravingFont: FONT_OPTIONS[0],
    symbolChoice: "",
    boxOption: BOX_OPTIONS[0],
    customNotes: "",
  });

  const [customValues, setCustomValues] = useState<Record<string, string>>({});

  useEffect(() => {
    trackViewItem({
      id: product.sku || product.id,
      name: product.name,
      category: product.categoryName,
      priceXaf: product.priceXaf,
    });
  }, [product.id, product.sku, product.name, product.categoryName, product.priceXaf]);

  const images =
    product.images.length > 0
      ? product.images
      : [{ id: "default", url: "/images/demo/product-default.svg", alt: product.name }];
  const currentImg = images[activeImgIdx] || images[0];
  const isInStock = product.stockQty > 0;

  const customFieldsExtra = useMemo(() => {
    let fee = 0;
    let extraDays = 0;
    for (const cf of product.customFields) {
      const val = customValues[cf.label]?.trim();
      if (val) {
        fee += cf.extraFeeXaf;
        extraDays += cf.extraDays;
      }
    }
    return { fee, extraDays };
  }, [product.customFields, customValues]);

  const baseExtraFee =
    product.isCustomizable && !isProfessionMode
      ? computeFullCustomizationExtraFee({
          metalColor: selection.metalColor,
          materialChoice: selection.materialChoice,
          boxOption: selection.boxOption,
          velvetBoxFeeXaf: pricingConfig.velvetBoxFeeXaf,
          giftBoxFeeXaf: pricingConfig.giftBoxFeeXaf,
        })
      : 0;

  const totalExtraFee = baseExtraFee + customFieldsExtra.fee;
  const effectiveUnitPrice = product.priceXaf + totalExtraFee;

  const activeZone = zones.find((z) => z.city === selectedCity) || zones[0];
  const deliveryEstimate = useMemo(
    () =>
      computeDeliveryEstimate({
        product: {
          fabricationType: product.fabricationType,
          productionMinDays: product.productionMinDays,
          productionMaxDays: product.productionMaxDays,
          engravingExtraDays: product.engravingExtraDays,
          hasEngraving: Boolean(selection.engravingText.trim()),
          customFieldsExtraDays: customFieldsExtra.extraDays,
        },
        zoneMinDays: activeZone?.minDays ?? 1,
        zoneMaxDays: activeZone?.maxDays ?? 2,
        config: pricingConfig.deliveryDefaults,
      }),
    [
      product.fabricationType,
      product.productionMinDays,
      product.productionMaxDays,
      product.engravingExtraDays,
      selection.engravingText,
      customFieldsExtra.extraDays,
      activeZone,
      pricingConfig.deliveryDefaults,
    ]
  );

  const handleUploadCustomImage = async (fieldLabel: string, file: File) => {
    setValidationError(null);
    setUploadingFieldId(fieldLabel);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setValidationError(data.error || "Erreur d'envoi de l'image.");
        return;
      }
      setCustomValues((prev) => ({ ...prev, [fieldLabel]: data.url }));
    } finally {
      setUploadingFieldId(null);
    }
  };

  const pushToCart = (redirectToCheckout = false) => {
    if (!isInStock) return;

    // Validate required product-specific custom fields
    for (const cf of product.customFields) {
      if (cf.required && !customValues[cf.label]?.trim()) {
        setEngravingOpen(true);
        setValidationError(`Veuillez renseigner le champ obligatoire : « ${cf.label} ».`);
        return;
      }
    }

    setValidationError(null);
    const cleanedCustomValues: Record<string, string> = {};
    for (const [k, v] of Object.entries(customValues)) {
      if (v.trim()) cleanedCustomValues[k] = v.trim();
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      priceXaf: product.priceXaf,
      extraFeeXaf: totalExtraFee,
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
      boxOption: product.isCustomizable ? selection.boxOption : undefined,
      customNotes:
        product.isCustomizable && selection.customNotes.trim()
          ? selection.customNotes.trim()
          : undefined,
      customValues:
        Object.keys(cleanedCustomValues).length > 0 ? cleanedCustomValues : undefined,
      estimatedDeliveryLabel: `${activeZone.city} : ${deliveryEstimate.formattedRange}`,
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
      setAddedBanner(true);
      setTimeout(() => setAddedBanner(false), 3500);
      openDrawer();
    }
  };

  const previewFontClass =
    selection.engravingFont.includes("Calligraphie")
      ? "font-serif-title italic"
      : selection.engravingFont.includes("Majuscules")
      ? "font-serif-title uppercase tracking-[0.22em]"
      : selection.engravingFont.includes("Moderne")
      ? "font-sans tracking-wider"
      : "font-serif-title";

  return (
    <div className="space-y-10 pb-16 sm:pb-0">
      {/* Top 2-Column Jewelry Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-start">
        {/* Gallery */}
        <div className="space-y-3">
          <div className="relative bg-[#faf8f5] border border-gray-200 rounded-xl aspect-[4/3] sm:aspect-square overflow-hidden flex items-center justify-center p-3 sm:p-4">
            {product.badge && (
              <span className="absolute top-3 left-3 z-10 bg-white border border-gray-200 text-[10px] font-bold text-gray-800 uppercase px-2.5 py-1 rounded">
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
            {product.videoUrl && (
              <button
                type="button"
                onClick={() => setProductVideoOpen(true)}
                className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 bg-[#141414]/90 hover:bg-black text-white text-[11px] font-semibold px-3 py-2 rounded-lg border border-[#c59a3f]/60 cursor-pointer transition"
              >
                <Video className="w-3.5 h-3.5 text-[#d7aa52]" />
                <span>Voir la vidéo ({product.videoDurationSec || 30}s)</span>
              </button>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2.5">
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

        {/* Right Column: Price + Delivery Date + Top-of-Page Quick Options + Buy */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#b58b38] mb-1.5">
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

          {/* Price & Stock row */}
          <div className="mt-3 flex flex-wrap items-center gap-3 pb-4 border-b border-gray-200">
            <div>
              {isProfessionMode && (
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  À partir de (Acier 316L)
                </span>
              )}
              <span className="text-2xl sm:text-3xl font-bold text-[#b58b38]">
                {formatXaf(effectiveUnitPrice)}
              </span>
              {totalExtraFee > 0 && (
                <span className="block text-[11px] text-gray-500 mt-0.5">
                  Base {formatXaf(product.priceXaf)} + options {formatXaf(totalExtraFee)}
                </span>
              )}
            </div>
            {isProfessionMode ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9b7424] bg-[#fcf6e8] border border-[#e8d6ad] px-2.5 py-1 rounded">
                Sur mesure • Bon à Graver
              </span>
            ) : isInStock ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                {product.fabricationType === "PRET_A_EXPEDIER"
                  ? "En stock"
                  : "Fabriqué à la commande"}
              </span>
            ) : (
              <span className="inline-flex items-center text-xs font-medium text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded">
                Rupture de stock
              </span>
            )}
            <span className="text-xs font-mono text-gray-400 ml-auto">Réf. {product.sku}</span>
          </div>

          {/* Live Calculated Delivery Estimate Banner */}
          <div className="mt-4 bg-[#faf8f5] border border-[#e8d6ad] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-xs">
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#b58b38] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div>
                <p className="font-bold text-gray-900">
                  {getFabricationLabel(product.fabricationType)} • Livré à {activeZone.city}{" "}
                  <span className="text-[#b58b38]">{deliveryEstimate.formattedRange}</span>
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {deliveryEstimate.productionMaxDays > 0
                    ? `Atelier : ${deliveryEstimate.productionMinDays}-${deliveryEstimate.productionMaxDays} j ouvrés + Livraison : ${deliveryEstimate.shippingMinDays}-${deliveryEstimate.shippingMaxDays} j`
                    : `Expédition immédiate • Livraison : ${deliveryEstimate.shippingMinDays}-${deliveryEstimate.shippingMaxDays} j`}
                </p>
              </div>
            </div>
            {zones.length > 1 && (
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label="Ville de livraison estimée"
                className="bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-gray-800 shrink-0"
              >
                {zones.map((z) => (
                  <option key={z.city} value={z.city}>
                    {z.city}
                  </option>
                ))}
              </select>
            )}
          </div>

          <p className="mt-4 text-sm text-gray-600 leading-relaxed">{product.shortDesc}</p>

          {/* Profession Bespoke CTA OR Pure B2C Top-of-Page Quick Options + Direct Buy */}
          {isProfessionMode ? (
            <div className="mt-5 space-y-3">
              <div className="bg-[#fcf6e8] border border-[#e8d6ad] rounded-xl p-4 text-xs text-gray-800 leading-relaxed">
                <strong className="text-gray-900">Commande dédiée Corps de Métier :</strong> pièce
                gravée sur mesure (individuelle ou promotion) avec validation en ligne de votre{" "}
                <strong>Bon à Graver</strong> avant fabrication.
              </div>
              <a
                href="#commande-metier"
                className="block w-full text-center bg-black hover:bg-neutral-800 text-white text-sm font-semibold py-3.5 rounded-lg transition"
              >
                Configurer ma pièce sur mesure ↓
              </a>
            </div>
          ) : !isInStock ? (
            <div className="mt-5">
              <StockAlertBox
                productId={product.id}
                productName={product.name}
                variantHint={`${selection.metalColor} / ${selection.sizeSpec}`}
              />
            </div>
          ) : (
            <div id="personnalisation" className="mt-5 space-y-4 scroll-mt-24">
              {/* Top-of-page Compact Essential Selectors */}
              {product.isCustomizable && (
                <div className="space-y-3.5 bg-white border border-gray-200 rounded-xl p-4">
                  {/* Metal Color pills */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                      Argenté ou doré ? <span className="text-gray-900">{selection.metalColor}</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {colorsList.map((color) => {
                        const active = selection.metalColor === color;
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setSelection((s) => ({ ...s, metalColor: color }))}
                            className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
                              active
                                ? "bg-black text-white border-black"
                                : "bg-[#faf8f5] text-gray-800 border-gray-200 hover:border-black"
                            }`}
                          >
                            {formatOptionDisplay(color)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Size selector + Video measurement guide */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                        Taille : <span className="text-gray-900">{selection.sizeSpec}</span>
                      </p>
                      <div className="flex items-center gap-3">
                        {product.measurementGuide && (
                          <button
                            type="button"
                            onClick={() => setMeasureVideoOpen(true)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#b58b38] hover:text-black cursor-pointer"
                          >
                            <Video className="w-3.5 h-3.5" />
                            <span>
                              Comment mesurer ? ({product.measurementGuide.durationSec}s)
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSizeGuideOpen(true)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-600 hover:text-black cursor-pointer"
                        >
                          <Ruler className="w-3.5 h-3.5" />
                          <span>Je ne connais pas ma taille</span>
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {sizesList.map((sz) => {
                        const active = selection.sizeSpec === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setSelection((s) => ({ ...s, sizeSpec: sz }))}
                            className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border transition cursor-pointer ${
                              active
                                ? "bg-black text-white border-black"
                                : "bg-[#faf8f5] text-gray-800 border-gray-200 hover:border-black"
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Material selector */}
                  {materialsList.length > 1 && (
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                        Matière
                      </p>
                      <select
                        value={selection.materialChoice}
                        onChange={(e) =>
                          setSelection((s) => ({ ...s, materialChoice: e.target.value }))
                        }
                        className="w-full text-xs font-medium px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
                      >
                        {materialsList.map((mat) => (
                          <option key={mat} value={mat}>
                            {formatOptionDisplay(mat)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Collapsible Engraving, Custom Fields & Gift Box */}
                  <div className="pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setEngravingOpen((o) => !o)}
                      className="w-full flex items-center justify-between text-xs font-semibold text-gray-900 py-1 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <SlidersHorizontal className="w-3.5 h-3.5 text-[#b58b38]" />
                        <span>
                          Gravure, écrin &amp; personnalisation
                          {product.customFields.some((f) => f.required) ? " (requis)" : " (optionnel)"}
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 transition-transform ${
                          engravingOpen ? "rotate-180 text-black" : ""
                        }`}
                      />
                    </button>

                    {engravingOpen && (
                      <div className="mt-3 space-y-3.5 pt-3 border-t border-gray-100">
                        {/* Standard Engraving + Live Preview */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <label className="block">
                            <span className="text-[11px] font-semibold text-gray-700">
                              Écrivez le texte exactement comme vous le voulez. Vérifiez l&rsquo;orthographe et les accents.
                            </span>
                            <input
                              type="text"
                              maxLength={40}
                              value={selection.engravingText}
                              onChange={(e) =>
                                setSelection((s) => ({ ...s, engravingText: e.target.value }))
                              }
                              placeholder="Ex. K. MBARGA • 14.02.26"
                              className="mt-1 w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-semibold text-gray-700">
                              Police de gravure
                            </span>
                            <select
                              value={selection.engravingFont}
                              onChange={(e) =>
                                setSelection((s) => ({ ...s, engravingFont: e.target.value }))
                              }
                              className="mt-1 w-full text-xs px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
                            >
                              {FONT_OPTIONS.map((f) => (
                                <option key={f} value={f}>
                                  {f}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        {/* Live Visual Engraving Preview */}
                        {selection.engravingText.trim() && (
                          <div className="bg-[#141414] border border-[#c59a3f]/60 rounded-xl p-4 text-center">
                            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-neutral-400 mb-1.5 flex items-center justify-center gap-1">
                              <Sparkles className="w-3 h-3 text-[#d7aa52]" />
                              <span>Aperçu en direct de votre gravure</span>
                            </p>
                            <p className={`text-lg sm:text-xl text-[#d7aa52] ${previewFontClass}`}>
                              {selection.engravingText}
                            </p>
                          </div>
                        )}

                        {/* Product-specific Dynamic Custom Fields */}
                        {product.customFields.map((cf) => (
                          <div key={cf.id} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-gray-800">
                                {cf.label}
                                {cf.required ? " *" : ""}
                              </span>
                              <span className="text-[10px] text-[#b58b38] font-semibold">
                                {cf.extraFeeXaf > 0 ? `+${formatXaf(cf.extraFeeXaf)}` : ""}
                                {cf.extraFeeXaf > 0 && cf.extraDays > 0 ? " • " : ""}
                                {cf.extraDays > 0 ? `+${cf.extraDays} j` : ""}
                              </span>
                            </div>

                            {cf.fieldType === "IMAGE" ? (
                              <div className="flex flex-wrap items-center gap-2.5">
                                <label className="inline-flex items-center gap-1.5 bg-[#faf8f5] border border-gray-300 hover:border-black text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer">
                                  <Upload className="w-3.5 h-3.5 text-[#b58b38]" />
                                  <span>
                                    {uploadingFieldId === cf.label
                                      ? "Envoi..."
                                      : customValues[cf.label]
                                      ? "Changer l'image"
                                      : "Importer votre image"}
                                  </span>
                                  <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) handleUploadCustomImage(cf.label, f);
                                    }}
                                    className="hidden"
                                  />
                                </label>
                                {customValues[cf.label] && (
                                  <span className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5" /> Image jointe
                                  </span>
                                )}
                              </div>
                            ) : cf.fieldType === "TEXT_LONG" ? (
                              <textarea
                                rows={2}
                                maxLength={cf.maxLength || 200}
                                value={customValues[cf.label] || ""}
                                onChange={(e) =>
                                  setCustomValues((prev) => ({
                                    ...prev,
                                    [cf.label]: e.target.value,
                                  }))
                                }
                                placeholder={cf.helperText || cf.label}
                                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                              />
                            ) : cf.fieldType === "DATE" ? (
                              <input
                                type="date"
                                value={customValues[cf.label] || ""}
                                onChange={(e) =>
                                  setCustomValues((prev) => ({
                                    ...prev,
                                    [cf.label]: e.target.value,
                                  }))
                                }
                                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                              />
                            ) : cf.fieldType === "SELECT" && cf.options.length > 0 ? (
                              <select
                                value={customValues[cf.label] || ""}
                                onChange={(e) =>
                                  setCustomValues((prev) => ({
                                    ...prev,
                                    [cf.label]: e.target.value,
                                  }))
                                }
                                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
                              >
                                <option value="">Choisir...</option>
                                {cf.options.map((o) => (
                                  <option key={o} value={o}>
                                    {o}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type="text"
                                maxLength={cf.maxLength || 60}
                                value={customValues[cf.label] || ""}
                                onChange={(e) =>
                                  setCustomValues((prev) => ({
                                    ...prev,
                                    [cf.label]: e.target.value,
                                  }))
                                }
                                placeholder={cf.helperText || cf.label}
                                className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                              />
                            )}
                            {cf.helperText && cf.fieldType === "IMAGE" && (
                              <p className="text-[10px] text-gray-500">{cf.helperText}</p>
                            )}
                          </div>
                        ))}

                        {/* Gift Box */}
                        <label className="block">
                          <span className="text-[11px] font-semibold text-gray-700">
                            Présentation &amp; Écrin
                          </span>
                          <select
                            value={selection.boxOption}
                            onChange={(e) =>
                              setSelection((s) => ({ ...s, boxOption: e.target.value }))
                            }
                            className="mt-1 w-full text-xs px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
                          >
                            <option value={BOX_OPTIONS[0]}>{BOX_OPTIONS[0]}</option>
                            <option value={BOX_OPTIONS[1]}>
                              {BOX_OPTIONS[1]} (+{formatXaf(pricingConfig.velvetBoxFeeXaf)})
                            </option>
                            <option value={BOX_OPTIONS[2]}>
                              {BOX_OPTIONS[2]} (+{formatXaf(pricingConfig.giftBoxFeeXaf)})
                            </option>
                          </select>
                        </label>

                        <label className="block">
                          <span className="text-[11px] font-semibold text-gray-700">
                            C&rsquo;est un cadeau ? Ajoutez un petit mot, nous le glissons avec le bijou (à confirmer).
                          </span>
                          <input
                            type="text"
                            maxLength={140}
                            value={selection.customNotes}
                            onChange={(e) =>
                              setSelection((s) => ({ ...s, customNotes: e.target.value }))
                            }
                            placeholder="Votre petit mot cadeau (facultatif)"
                            className="mt-1 w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Quantity & Direct Buy Buttons */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-gray-700">Quantité</span>
                <div className="inline-flex items-center border border-gray-300 rounded-lg bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-gray-600 hover:text-black cursor-pointer"
                    aria-label="Diminuer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-4 text-sm font-semibold text-gray-900">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="p-2.5 text-gray-600 hover:text-black cursor-pointer"
                    aria-label="Augmenter"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {validationError && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>{validationError}</span>
                </div>
              )}

              {addedBanner && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold">
                  <Check className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>C&rsquo;est dans votre panier.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => pushToCart(false)}
                  className="w-full min-h-[46px] border border-gray-300 hover:border-black bg-white text-gray-900 text-sm font-medium py-3 rounded-lg transition cursor-pointer"
                >
                  Ajouter au panier
                </button>
                <button
                  type="button"
                  onClick={() => pushToCart(true)}
                  className="w-full min-h-[46px] bg-black hover:bg-neutral-800 text-white text-sm font-semibold py-3 rounded-lg transition cursor-pointer"
                >
                  Commander
                </button>
              </div>

              <a
                href={buildWhatsAppLink(
                  `Bonjour Dollars Bijoux, je souhaite commander : ${product.name}, ${selection.metalColor}, taille ${selection.sizeSpec}, texte à graver : ${
                    selection.engravingText.trim() || "sans gravure"
                  }. Je suis à ${selectedCity}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 border border-[#d7aa52] bg-[#faf8f5] hover:bg-[#f3ebd8] text-gray-900 text-xs sm:text-sm font-semibold py-2.5 rounded-lg transition"
              >
                <span>Commander sur WhatsApp</span>
              </a>
            </div>
          )}

          {/* Guarantees */}
          <ul className="mt-5 pt-5 border-t border-gray-200 space-y-2 text-xs text-gray-600">
            <li className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#c59a3f] shrink-0" strokeWidth={1.75} />
              <span>Paiement Mobile Money (OM / MTN MoMo) ou à la livraison en FCFA.</span>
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

      {/* Profession 4-step configurator when applicable */}
      {isProfessionMode && product.professionSlug && product.professionName && (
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
      )}

      {/* Editorial Description + Quick Product FAQ */}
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

          {/* Compact Product FAQ to prevent repetitive WhatsApp questions */}
          <div className="pt-5 mt-5 border-t border-gray-100 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b58b38]">
              QUESTIONS FRÉQUENTES
            </p>
            <div className="divide-y divide-gray-100">
              {PRODUCT_QUICK_FAQ.map((faq) => (
                <details key={faq.id} className="py-2.5 group">
                  <summary className="list-none flex items-center justify-between gap-3 text-xs font-semibold text-gray-900 cursor-pointer">
                    <span>{faq.question}</span>
                    <span className="text-[#b58b38] font-mono">+</span>
                  </summary>
                  <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#faf8f5] border border-gray-200 rounded-xl p-6 space-y-4 h-fit">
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
              <dt className="text-gray-500">Fabrication</dt>
              <dd className="font-semibold text-gray-900">
                {getFabricationLabel(product.fabricationType)}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-2">
              <dt className="text-gray-500">Livraison estimée</dt>
              <dd className="font-semibold text-[#b58b38] text-right">
                {deliveryEstimate.formattedRange}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Sticky Mobile Buy Bar (B2C in stock) */}
      {!isProfessionMode && isInStock && (
        <div className="sm:hidden print:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 px-4 py-3 flex items-center justify-between gap-3 shadow-2xl">
          <div>
            <p className="text-[10px] text-gray-500 uppercase font-semibold">Total unitaire</p>
            <p className="text-base font-bold text-[#b58b38] leading-tight">
              {formatXaf(effectiveUnitPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => pushToCart(true)}
            className="flex-1 max-w-[200px] min-h-[44px] bg-black text-white text-xs font-bold rounded-lg px-4 py-2.5 cursor-pointer"
          >
            Commander maintenant
          </button>
        </div>
      )}

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />

      {product.measurementGuide && (
        <VideoModal
          open={measureVideoOpen}
          onClose={() => setMeasureVideoOpen(false)}
          title={product.measurementGuide.title}
          description={product.measurementGuide.description}
          videoUrl={product.measurementGuide.videoUrl}
        />
      )}

      {product.videoUrl && (
        <VideoModal
          open={productVideoOpen}
          onClose={() => setProductVideoOpen(false)}
          title={`Présentation — ${product.name}`}
          videoUrl={product.videoUrl}
        />
      )}
    </div>
  );
}

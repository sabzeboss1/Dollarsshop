"use client";

import { useState } from "react";
import { ChevronDown, Check, ShoppingBag, ArrowRight, ArrowLeft, AlertCircle, Ruler } from "lucide-react";
import { SizeGuideModal } from "./SizeGuideModal";
import { formatXaf } from "@/lib/utils";
import { formatOptionDisplay } from "@/lib/pricing";

export interface ProductCustomizationSelection {
  metalColor: string;
  sizeSpec: string;
  materialChoice: string;
  engravingText: string;
  engravingFont: string;
  symbolChoice: string;
  boxOption: string;
  customNotes: string;
}

interface ProductConfiguratorProps {
  sku: string;
  productName: string;
  metalColors: string[];
  availableSizes: string[];
  materialOptions: string[];
  isInStock: boolean;
  velvetBoxFeeXaf?: number;
  giftBoxFeeXaf?: number;
  selection: ProductCustomizationSelection;
  onChange: (next: ProductCustomizationSelection) => void;
  validationError: string | null;
  onClearError: () => void;
  onAddToCart: () => void;
  onOrderNow: () => void;
}

export const FONT_OPTIONS = [
  "Classique Joaillerie (Serif)",
  "Moderne Épurée (Sans-Serif)",
  "Calligraphie (Italique)",
  "Majuscules Héraldiques",
];

export const SYMBOL_OPTIONS = [
  "Aucun symbole",
  "Caducée Médical",
  "Balance de Thémis",
  "Compas & Équerre",
  "Blason / Armoiries",
  "Cœur gravé",
  "Monogramme / Initiales",
];

export const BOX_OPTIONS = [
  "Écrin standard Dollars Bijoux (inclus)",
  "Écrin velours bordeaux prestige",
  "Coffret cadeau avec carte message",
];

export function isEssentialCustomizationComplete(sel: ProductCustomizationSelection): boolean {
  return Boolean(sel.metalColor.trim() && sel.sizeSpec.trim() && sel.materialChoice.trim());
}

export function getMissingEssentialFields(sel: ProductCustomizationSelection): string[] {
  const missing: string[] = [];
  if (!sel.metalColor.trim()) missing.push("Coloration du Métal");
  if (!sel.sizeSpec.trim()) missing.push("Taille");
  if (!sel.materialChoice.trim()) missing.push("Matière de votre choix");
  return missing;
}

export function ProductConfigurator({
  sku,
  productName,
  metalColors,
  availableSizes,
  materialOptions,
  isInStock,
  velvetBoxFeeXaf = 3000,
  giftBoxFeeXaf = 4500,
  selection,
  onChange,
  validationError,
  onClearError,
  onAddToCart,
  onOrderNow,
}: ProductConfiguratorProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stepError, setStepError] = useState<string | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const colorsList =
    metalColors.length > 0
      ? metalColors
      : ["Or Jaune 18K", "Argent / Acier Poli", "Or Rose", "Bicolore Or & Argent", "Noir Brossé"];

  const sizesList =
    availableSizes.length > 0
      ? availableSizes
      : ["Standard / Ajustable", "Taille 54", "Taille 56", "Taille 58", "Taille 60", "Taille 62", "Sur mesure"];

  const materialsList =
    materialOptions.length > 0
      ? materialOptions
      : ["Acier 316L Inaltérable", "Acier 316L Placage Or 18K (+3500)", "Argent Massif 925 (+25000)", "Or 18K (Sur commande)"];

  const step1Complete = isEssentialCustomizationComplete(selection);
  const activeError = stepError || validationError;

  const updateField = <K extends keyof ProductCustomizationSelection>(
    field: K,
    value: ProductCustomizationSelection[K]
  ) => {
    setStepError(null);
    onClearError();
    onChange({ ...selection, [field]: value });
  };

  const goToStep = (target: 1 | 2 | 3) => {
    if (target > 1 && !step1Complete) {
      const missing = getMissingEssentialFields(selection);
      setStep(1);
      setStepError(
        `Veuillez compléter les champs obligatoires de l'Étape 1 : ${missing.join(", ")}.`
      );
      return;
    }
    setStepError(null);
    onClearError();
    setStep(target);
  };

  const handleNext = () => {
    if (step === 1) {
      goToStep(2);
    } else if (step === 2) {
      goToStep(3);
    }
  };

  const tabs: { id: 1 | 2 | 3; label: string }[] = [
    { id: 1, label: "Étape 1 – Essentiels" },
    { id: 2, label: "Étape 2 – Personnalisations" },
    { id: 3, label: "Étape 3 – Autres détails" },
  ];

  const engravingPreviewClass =
    selection.engravingFont.includes("Calligraphie")
      ? "font-serif italic tracking-normal"
      : selection.engravingFont.includes("Héraldiques")
      ? "font-serif uppercase tracking-[0.22em]"
      : selection.engravingFont.includes("Moderne")
      ? "font-sans tracking-wide"
      : "font-serif tracking-wide";

  return (
    <section
      id="personnalisation"
      className={`bg-white border rounded-xl p-4 sm:p-8 shadow-sm scroll-mt-24 transition-colors ${
        activeError ? "border-red-300" : "border-gray-200"
      }`}
    >
      {/* Header matching maquette */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
            Personnalisez votre produit
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Configurez votre <span className="font-medium text-gray-800">{sku}</span> ({productName})
            selon vos préférences avant de l&apos;ajouter au panier
          </p>
        </div>

        {step1Complete ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
            Essentiels validés
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9b7424] bg-[#fcf6e8] border border-[#e8d6ad] px-3 py-1 rounded-full">
            Personnalisation requise avant commande
          </span>
        )}
      </div>

      {activeError && (
        <div className="mt-4 flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
          <span>{activeError}</span>
        </div>
      )}

      {/* Light grey panel with 3-step horizontal tabs */}
      <div className="mt-4 sm:mt-6 bg-[#f8f9fa] border border-gray-200/80 rounded-xl p-3 sm:p-6">
        {/* Stepper Tabs (compact 3-col horizontal even on mobile) */}
        <div className="grid grid-cols-3 bg-[#f1f2f4] rounded-lg overflow-hidden border border-gray-200/70 mb-4 sm:mb-6">
          {tabs.map((tab) => {
            const active = step === tab.id;
            const completed = (tab.id === 1 && step1Complete && step > 1) || step > tab.id;
            const shortLabel =
              tab.id === 1 ? "1. Essentiels" : tab.id === 2 ? "2. Gravure" : "3. Détails";
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => goToStep(tab.id)}
                className={`relative py-2.5 sm:py-3 px-1.5 sm:px-4 text-[11px] sm:text-sm text-center transition cursor-pointer flex items-center justify-center gap-1 sm:gap-2 ${
                  active
                    ? "bg-white text-gray-900 font-semibold border-b-2 border-black"
                    : completed
                    ? "text-gray-700 font-medium hover:bg-white/60"
                    : "text-gray-400 font-medium hover:text-gray-600"
                }`}
              >
                {completed && <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#b58b38] shrink-0" strokeWidth={2.2} />}
                <span className="sm:hidden truncate">{shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* STEP 1 – ESSENTIELS */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label
                htmlFor="config-metal-color"
                className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2"
              >
                Coloration du Métal <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="config-metal-color"
                  value={selection.metalColor}
                  onChange={(e) => updateField("metalColor", e.target.value)}
                  className={`w-full appearance-none bg-white border focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800 transition ${
                    activeError && !selection.metalColor
                      ? "border-red-400"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <option value="">Choisir coloration du métal</option>
                  {colorsList.map((color) => (
                    <option key={color} value={color}>
                      {formatOptionDisplay(color)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="config-size"
                  className="block text-xs sm:text-sm font-semibold text-gray-900"
                >
                  Taille <span className="text-red-600">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#b58b38] hover:underline cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Guide des tailles</span>
                </button>
              </div>
              <div className="relative">
                <select
                  id="config-size"
                  value={selection.sizeSpec}
                  onChange={(e) => updateField("sizeSpec", e.target.value)}
                  className={`w-full appearance-none bg-white border focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800 transition ${
                    activeError && !selection.sizeSpec
                      ? "border-red-400"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <option value="">Choisir taille</option>
                  {sizesList.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label
                htmlFor="config-material"
                className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2"
              >
                Matière de votre choix <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  id="config-material"
                  value={selection.materialChoice}
                  onChange={(e) => updateField("materialChoice", e.target.value)}
                  className={`w-full appearance-none bg-white border focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800 transition ${
                    activeError && !selection.materialChoice
                      ? "border-red-400"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <option value="">Choisir matière de votre choix</option>
                  {materialsList.map((mat) => (
                    <option key={mat} value={mat}>
                      {formatOptionDisplay(mat)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 – PERSONNALISATIONS */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="config-engraving"
                  className="block text-xs sm:text-sm font-semibold text-gray-900"
                >
                  Texte à graver en atelier (optionnel)
                </label>
                <span className="text-[11px] text-gray-400">
                  {selection.engravingText.length} / 50
                </span>
              </div>
              <input
                id="config-engraving"
                type="text"
                maxLength={50}
                value={selection.engravingText}
                onChange={(e) => updateField("engravingText", e.target.value)}
                placeholder="Ex. Prénom, initiales, date de mariage, promotion..."
                className="w-full bg-white border border-gray-200 hover:border-gray-300 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="config-font"
                  className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2"
                >
                  Police de gravure
                </label>
                <div className="relative">
                  <select
                    id="config-font"
                    value={selection.engravingFont}
                    onChange={(e) => updateField("engravingFont", e.target.value)}
                    className="w-full appearance-none bg-white border border-gray-200 hover:border-gray-300 focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800"
                  >
                    {FONT_OPTIONS.map((font) => (
                      <option key={font} value={font}>
                        {font}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="config-symbol"
                  className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2"
                >
                  Symbole ou emblème gravé
                </label>
                <div className="relative">
                  <select
                    id="config-symbol"
                    value={selection.symbolChoice || SYMBOL_OPTIONS[0]}
                    onChange={(e) =>
                      updateField(
                        "symbolChoice",
                        e.target.value === "Aucun symbole" ? "" : e.target.value
                      )
                    }
                    className="w-full appearance-none bg-white border border-gray-200 hover:border-gray-300 focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800"
                  >
                    {SYMBOL_OPTIONS.map((sym) => (
                      <option key={sym} value={sym}>
                        {sym}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {selection.engravingText.trim() && (
              <div className="bg-[#1d1d1f] border border-neutral-800 rounded-lg px-5 py-4 text-center">
                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-1.5">
                  Aperçu gravure atelier
                </p>
                <p className={`text-lg text-[#d7aa52] ${engravingPreviewClass}`}>
                  {selection.engravingText}
                </p>
              </div>
            )}
          </div>
        )}

        {/* STEP 3 – AUTRES DÉTAILS */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <label
                htmlFor="config-box"
                className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2"
              >
                Présentation &amp; Écrin
              </label>
              <div className="relative">
                <select
                  id="config-box"
                  value={selection.boxOption}
                  onChange={(e) => updateField("boxOption", e.target.value)}
                  className="w-full appearance-none bg-white border border-gray-200 hover:border-gray-300 focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800"
                >
                  {BOX_OPTIONS.map((box) => {
                    const extra = box.toLowerCase().includes("velours")
                      ? velvetBoxFeeXaf
                      : box.toLowerCase().includes("coffret cadeau")
                      ? giftBoxFeeXaf
                      : 0;
                    return (
                      <option key={box} value={box}>
                        {extra > 0 ? `${box} (+${formatXaf(extra)})` : box}
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label
                htmlFor="config-notes"
                className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2"
              >
                Instructions atelier ou mot cadeau (optionnel)
              </label>
              <textarea
                id="config-notes"
                rows={3}
                maxLength={400}
                value={selection.customNotes}
                onChange={(e) => updateField("customNotes", e.target.value)}
                placeholder="Ex. Gravure à l'intérieur de l'anneau, taille exacte en mm, message à joindre au coffret..."
                className="w-full bg-white border border-gray-200 hover:border-gray-300 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
              />
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b58b38] mb-3">
                Récapitulatif de votre configuration
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Coloration</dt>
                  <dd className="font-semibold text-gray-900">{selection.metalColor}</dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Taille</dt>
                  <dd className="font-semibold text-gray-900">{selection.sizeSpec}</dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Matière</dt>
                  <dd className="font-semibold text-gray-900">{selection.materialChoice}</dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Gravure</dt>
                  <dd className="font-semibold text-gray-900">
                    {selection.engravingText.trim()
                      ? `« ${selection.engravingText.trim()} »`
                      : "Sans gravure"}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Symbole</dt>
                  <dd className="font-semibold text-gray-900">
                    {selection.symbolChoice || "Aucun symbole"}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Écrin</dt>
                  <dd className="font-semibold text-gray-900">{selection.boxOption}</dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Step Navigation */}
      <div className="mt-6 pt-5 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setStepError(null);
                setStep((s) => (s === 3 ? 2 : 1));
              }}
              className="inline-flex items-center gap-2 border border-gray-300 hover:border-black bg-white text-gray-800 text-xs sm:text-sm font-medium px-5 py-2.5 rounded-lg transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              <span>Précédent</span>
            </button>
          ) : (
            <span className="text-xs text-gray-400">Étape 1 sur 3 • Champs * obligatoires</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 ml-auto">
          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold px-7 py-2.5 rounded-lg transition cursor-pointer"
            >
              <span>Suivant</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={!isInStock}
                onClick={onAddToCart}
                className="inline-flex items-center gap-2 border border-gray-300 hover:border-black bg-white text-gray-900 text-xs sm:text-sm font-medium px-5 py-2.5 rounded-lg transition disabled:opacity-40 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
                <span>Ajouter au panier</span>
              </button>
              <button
                type="button"
                disabled={!isInStock}
                onClick={onOrderNow}
                className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold px-6 py-2.5 rounded-lg transition disabled:opacity-40 cursor-pointer"
              >
                <span>Commander maintenant</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </>
          )}
        </div>
      </div>
      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </section>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Upload,
  Ruler,
  Phone,
  Search,
  AlertCircle,
  User,
  Users,
} from "lucide-react";
import { buildWhatsAppLink, formatXaf } from "@/lib/utils";
import { trackLead } from "@/lib/analytics";
import { SizeGuideModal } from "./SizeGuideModal";

interface ProfessionOrderConfiguratorProps {
  professionSlug: string;
  professionName: string;
  productId?: string;
  productName: string;
  productSku?: string;
  basePriceXaf?: number;
  metalColors?: string[];
  availableSizes?: string[];
  materialOptions?: string[];
  whatsappNumber?: string;
  initialMode?: "INDIVIDUEL" | "PROMOTION";
}

function getEmblemsForProfession(slug: string): string[] {
  const s = slug.toLowerCase();
  if (s.includes("sante") || s.includes("medec")) {
    return [
      "Caducée de Médecine",
      "Caducée de Pharmacie (Coupe d'Hygie)",
      "Croix Médicale & Serment d'Hippocrate",
      "Emblème Chirurgie / Dentaire",
      "Blason personnalisé (fichier joint)",
    ];
  }
  if (s.includes("droit") || s.includes("just")) {
    return [
      "Balance de Thémis",
      "Sceau Officiel du Barreau",
      "Emblème Notariat / Magistrature",
      "Glaive & Balance gravés",
      "Blason personnalisé (fichier joint)",
    ];
  }
  if (s.includes("ingen") || s.includes("archi")) {
    return [
      "Compas & Équerre d'Architecte",
      "Roue dentée & Compas d'Ingénieur",
      "Fil à plomb & Niveau Géomètre",
      "Monogramme Ordre National",
      "Blason personnalisé (fichier joint)",
    ];
  }
  if (s.includes("defense") || s.includes("arme")) {
    return [
      "Aigle & Écu Héraldique",
      "Insigne de Promotion d'Officiers",
      "Épées croisées & Couronne de Laurier",
      "Emblème Corps d'Armée / Unité",
      "Blason de promotion personnalisé (fichier joint)",
    ];
  }
  return [
    "Emblème officiel du corps de métier",
    "Monogramme & Initiales gravées",
    "Sceau héraldique d'ordre",
    "Blason personnalisé (fichier joint)",
  ];
}

export function ProfessionOrderConfigurator({
  professionSlug,
  professionName,
  productId = "",
  productName,
  productSku = "",
  basePriceXaf = 0,
  metalColors = [],
  availableSizes = [],
  materialOptions = [],
  whatsappNumber,
  initialMode = "INDIVIDUEL",
}: ProfessionOrderConfiguratorProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Step 1: Mode & Volume
  const [mode, setMode] = useState<"INDIVIDUEL" | "PROMOTION">(initialMode);
  const [quantity, setQuantity] = useState(initialMode === "PROMOTION" ? 25 : 1);
  const [wantPhysicalSample, setWantPhysicalSample] = useState(initialMode === "PROMOTION");

  // Step 2: Finish & Measures
  const [metalColor, setMetalColor] = useState("");
  const [sizeSpec, setSizeSpec] = useState("");
  const [materialChoice, setMaterialChoice] = useState("");

  // Step 3: Emblem & Protocol Engraving
  const emblems = getEmblemsForProfession(professionSlug);
  const [emblemChoice, setEmblemChoice] = useState(emblems[0]);
  const [titleOrGrade, setTitleOrGrade] = useState("");
  const [engravingName, setEngravingName] = useState("");
  const [promotionYear, setPromotionYear] = useState("");
  const [mottoOrOrderNumber, setMottoOrOrderNumber] = useState("");
  const [crestFileUrl, setCrestFileUrl] = useState("");
  const [crestFileName, setCrestFileName] = useState("");
  const [wantWhatsappProof, setWantWhatsappProof] = useState(true);

  // Step 4: Contact & Delivery
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [organizationOrSchool, setOrganizationOrSchool] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [confirmedRosterToken, setConfirmedRosterToken] = useState<string | null>(null);

  const colorsList =
    metalColors.length > 0
      ? metalColors
      : ["Or Jaune 18K", "Or Vieilli Héraldique", "Argent / Acier Poli", "Bicolore Or & Argent", "Noir Brossé"];

  const sizesList =
    availableSizes.length > 0
      ? availableSizes
      : [
          "Taille 54",
          "Taille 56",
          "Taille 58",
          "Taille 60",
          "Taille 62",
          "Taille 64",
          "Taille 66",
          "Standard / Chaîne 55 cm",
          "Sur mesure",
        ];

  const materialsList =
    materialOptions.length > 0
      ? materialOptions
      : [
          "Acier 316L Inaltérable (Prix indicatif)",
          "Acier 316L Placage Or 18K",
          "Argent Massif 925 (Sur devis)",
          "Or 18K Massif (Sur devis)",
        ];

  const handleModeSwitch = (nextMode: "INDIVIDUEL" | "PROMOTION") => {
    setMode(nextMode);
    if (nextMode === "PROMOTION") {
      setQuantity((q) => (q < 10 ? 25 : q));
      setWantPhysicalSample(true);
      if (!sizeSpec) setSizeSpec("Liste des tailles par membre à transmettre");
    } else {
      setQuantity(1);
      setWantPhysicalSample(false);
      if (sizeSpec === "Liste des tailles par membre à transmettre") setSizeSpec("");
    }
  };

  const validateStep = (targetStep: number): string | null => {
    if (targetStep >= 2) {
      if (mode === "PROMOTION" && quantity < 5) {
        return "Pour une commande de promotion ou d'ordre, indiquez au moins 5 pièces.";
      }
      if (quantity < 1) return "Indiquez une quantité valide.";
    }
    if (targetStep >= 3) {
      if (!metalColor) return "Veuillez choisir la coloration du métal.";
      if (!materialChoice) return "Veuillez choisir la matière souhaitée.";
      if (!sizeSpec) return "Veuillez choisir une taille (ou utilisez le Guide des tailles).";
    }
    if (targetStep >= 4) {
      if (!emblemChoice) return "Veuillez sélectionner l'emblème de votre corps de métier.";
    }
    return null;
  };

  const goToStep = (target: 1 | 2 | 3 | 4) => {
    setError(null);
    const err = validateStep(target);
    if (err) {
      setError(err);
      return;
    }
    setStep(target);
  };

  const handleCrestUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur d'envoi du blason.");
        return;
      }
      setCrestFileUrl(data.url);
      setCrestFileName(file.name);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const err = validateStep(4);
    if (err) {
      setError(err);
      return;
    }
    if (customerName.trim().length < 2 || customerPhone.trim().length < 6) {
      setError("Veuillez renseigner votre nom complet et votre numéro de téléphone / WhatsApp.");
      return;
    }
    if (deliveryCity.trim().length < 2 || deliveryAddress.trim().length < 3) {
      setError("Veuillez préciser la ville et le lieu de remise.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/profession-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          professionSlug,
          professionName,
          productId,
          productName,
          productSku,
          basePriceXaf,
          quantity: Number(quantity),
          metalColor,
          sizeSpec,
          materialChoice,
          emblemChoice,
          titleOrGrade,
          engravingName,
          promotionYear,
          mottoOrOrderNumber,
          crestFileUrl,
          wantWhatsappProof,
          wantPhysicalSample,
          customerName,
          customerPhone,
          customerEmail,
          organizationOrSchool,
          deliveryCity,
          deliveryAddress,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'enregistrement du dossier.");
        return;
      }
      setConfirmedRef(data.order.reference);
      setConfirmedRosterToken(data.order.rosterToken || null);
      trackLead({
        leadType: "METIER",
        reference: data.order.reference,
        valueXaf: basePriceXaf * Number(quantity),
      });
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    const waMessage = [
      `Bonjour Dollars Bijoux, je viens d'ouvrir le dossier Corps de Métier ${confirmedRef}.`,
      `Corporation : ${professionName} (${mode === "PROMOTION" ? "Commande Promotion" : "Pièce Individuelle"})`,
      `Pièce : ${quantity}x ${productName}`,
      `Spécifications : ${metalColor} • ${materialChoice} • ${sizeSpec}`,
      `Emblème : ${emblemChoice}`,
      titleOrGrade || engravingName
        ? `Gravure : ${[titleOrGrade, engravingName, promotionYear].filter(Boolean).join(" ")}`
        : "",
      wantWhatsappProof ? "Je souhaite valider mon Bon à Graver sur WhatsApp." : "",
    ]
      .filter(Boolean)
      .join("\n");

    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm">
        <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          DOSSIER SUR MESURE ENREGISTRÉ
        </p>
        <h3 className="font-serif-title text-2xl font-bold text-gray-900 mt-1">
          Dossier {confirmedRef} transmis à l&apos;atelier
        </h3>
        <p className="text-sm text-gray-600 mt-2 max-w-lg mx-auto">
          {wantWhatsappProof
            ? "Notre maître graveur prépare votre aperçu (Bon à Graver) et vous l'envoie sur WhatsApp pour validation avant toute gravure."
            : "Notre équipe atelier vous contacte rapidement pour confirmer les détails de fabrication et de remise."}
        </p>

        {mode === "PROMOTION" && confirmedRosterToken && (
          <div className="mt-5 max-w-lg mx-auto bg-[#faf8f5] border border-[#e8d6ad] rounded-xl p-4 text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b58b38]">
              LIEN DÉLÉGUÉ DE PROMOTION • COLLECTE DES TAILLES &amp; GRAVURES
            </p>
            <p className="text-xs text-gray-700 mt-1">
              Partagez ce portail dans le groupe WhatsApp de votre promotion ou importez directement votre liste CSV des membres :
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Link
                href={`/promotion/${confirmedRosterToken}`}
                className="inline-flex items-center gap-1.5 bg-[#141414] hover:bg-neutral-800 text-[#d7aa52] text-xs font-semibold px-4 py-2.5 rounded-lg transition"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Ouvrir la liste des membres ({quantity} pcs)</span>
              </Link>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppLink(waMessage, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-3 rounded-lg transition"
          >
            <Phone className="w-4 h-4" />
            <span>Recevoir mon Bon à Graver sur WhatsApp</span>
          </a>
          <Link
            href={`/suivi?ref=${encodeURIComponent(confirmedRef)}`}
            className="inline-flex items-center gap-2 border border-gray-300 hover:border-black text-gray-900 text-xs font-medium px-5 py-3 rounded-lg transition"
          >
            <Search className="w-4 h-4" />
            <span>Suivre mon dossier</span>
          </Link>
        </div>
      </div>
    );
  }

  const tabs: { id: 1 | 2 | 3 | 4; label: string }[] = [
    { id: 1, label: "1. Mode & Volume" },
    { id: 2, label: "2. Finition & Taille" },
    { id: 3, label: "3. Emblème & Gravure" },
    { id: 4, label: "4. Validation" },
  ];

  const previewEngravingLine = [titleOrGrade, engravingName, promotionYear]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" • ");

  return (
    <form
      id="commande-metier"
      onSubmit={handleSubmit}
      className="bg-white border border-gray-200 rounded-xl p-4 sm:p-8 shadow-sm scroll-mt-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38] mb-1">
            COMMANDE SUR MESURE • {professionName.toUpperCase()}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
            Configurer votre dossier de distinction
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Pièce : <strong className="text-gray-800">{productName}</strong>
            {basePriceXaf > 0 ? ` — À partir de ${formatXaf(basePriceXaf)}` : ""} • Validation Bon à
            Graver avant usinage.
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-4 sm:mt-6 bg-[#f8f9fa] border border-gray-200/80 rounded-xl p-3 sm:p-6">
        {/* 4-Step Tabs */}
        <div className="grid grid-cols-4 bg-[#f1f2f4] rounded-lg overflow-hidden border border-gray-200/70 mb-4 sm:mb-6">
          {tabs.map((tab) => {
            const active = step === tab.id;
            const completed = step > tab.id;
            const shortLabel =
              tab.id === 1 ? "1. Mode" : tab.id === 2 ? "2. Taille" : tab.id === 3 ? "3. Gravure" : "4. Fin";
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => goToStep(tab.id)}
                className={`py-2.5 sm:py-3 px-1 sm:px-3 text-[10px] sm:text-xs text-center transition cursor-pointer flex items-center justify-center gap-1 ${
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

        {/* STEP 1: MODE & VOLUME */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                Type de commande sur mesure <span className="text-red-600">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleModeSwitch("INDIVIDUEL")}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                    mode === "INDIVIDUEL"
                      ? "border-black bg-white shadow-xs"
                      : "border-gray-200 bg-white/70 hover:border-gray-400"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                    <User
                      className={`w-4 h-4 ${mode === "INDIVIDUEL" ? "text-[#b58b38]" : "text-gray-400"}`}
                    />
                    <span>Pièce individuelle (1 à 5 pcs)</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Pour vous-même, une soutenance, une prestation de serment ou un cadeau de
                    nomination.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleModeSwitch("PROMOTION")}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                    mode === "PROMOTION"
                      ? "border-black bg-white shadow-xs"
                      : "border-gray-200 bg-white/70 hover:border-gray-400"
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                    <Users
                      className={`w-4 h-4 ${mode === "PROMOTION" ? "text-[#b58b38]" : "text-gray-400"}`}
                    />
                    <span>Promotion / Ordre / Amicale (10+ pcs)</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Tarif dégressif de groupe, gravure nominative individuelle et prototype
                    physique possible avant série.
                  </p>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  Nombre de pièces <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  min={mode === "PROMOTION" ? 5 : 1}
                  max={5000}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-900"
                />
              </div>

              {mode === "PROMOTION" && (
                <label className="flex items-center gap-2.5 bg-white border border-[#e8d6ad] rounded-lg px-4 py-3 text-xs text-gray-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wantPhysicalSample}
                    onChange={(e) => setWantPhysicalSample(e.target.checked)}
                  />
                  <span>
                    <strong>Demander un échantillon physique</strong> pour validation par la
                    promotion avant série
                  </span>
                </label>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: FINITION & TAILLE */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                Coloration du Métal <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  value={metalColor}
                  onChange={(e) => setMetalColor(e.target.value)}
                  className="w-full appearance-none bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800"
                >
                  <option value="">Choisir coloration du métal</option>
                  {colorsList.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs sm:text-sm font-semibold text-gray-900">
                  Taille <span className="text-red-600">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#b58b38] hover:underline cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Guide des tailles</span>
                </button>
              </div>
              <div className="relative">
                <select
                  value={sizeSpec}
                  onChange={(e) => setSizeSpec(e.target.value)}
                  className="w-full appearance-none bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800"
                >
                  <option value="">Choisir taille</option>
                  {mode === "PROMOTION" && (
                    <option value="Liste des tailles par membre à transmettre">
                      Liste des tailles par membre à transmettre ultérieurement
                    </option>
                  )}
                  {sizesList.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                Matière de votre choix <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  value={materialChoice}
                  onChange={(e) => setMaterialChoice(e.target.value)}
                  className="w-full appearance-none bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800"
                >
                  <option value="">Choisir matière</option>
                  {materialsList.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: EMBLEM & PROTOCOL ENGRAVING */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                Emblème officiel ({professionName}) <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <select
                  value={emblemChoice}
                  onChange={(e) => setEmblemChoice(e.target.value)}
                  className="w-full appearance-none bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 pr-10 text-sm text-gray-800"
                >
                  {emblems.map((em) => (
                    <option key={em} value={em}>
                      {em}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Titre / Grade (ex. Dr., Me., Ing., Cne)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={titleOrGrade}
                  onChange={(e) => setTitleOrGrade(e.target.value)}
                  placeholder="Ex. Dr., Maître, Capitaine..."
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Nom / Initiales à graver
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={engravingName}
                  onChange={(e) => setEngravingName(e.target.value)}
                  placeholder="Ex. A. Mbarga ou gravures individuelles"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Promotion / Année / Serment
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={promotionYear}
                  onChange={(e) => setPromotionYear(e.target.value)}
                  placeholder="Ex. Promo 2026, Promotion Honneur"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  N° d&apos;ordre ou Devise (optionnel)
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={mottoOrOrderNumber}
                  onChange={(e) => setMottoOrOrderNumber(e.target.value)}
                  placeholder="Ex. Honneur & Patrie, Ordre n°412"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {previewEngravingLine && (
              <div className="bg-[#1d1d1f] border border-neutral-800 rounded-lg px-5 py-4 text-center">
                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400 mb-1">
                  Aperçu gravure protocolaire — {emblemChoice}
                </p>
                <p className="font-serif-title text-base sm:text-lg text-[#d7aa52] tracking-wide">
                  {previewEngravingLine}
                </p>
              </div>
            )}

            <div className="bg-white border border-dashed border-gray-300 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-gray-600">
                {crestFileUrl ? (
                  <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    Blason joint : {crestFileName}
                  </span>
                ) : (
                  <span>Blason d&apos;école, d&apos;ordre ou d&apos;unité (optionnel — PNG, JPG, PDF)</span>
                )}
              </div>
              <label className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black bg-[#faf8f5] px-3.5 py-2 rounded-lg text-xs font-semibold text-gray-900 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#b58b38]" />
                <span>{uploading ? "Envoi..." : "Joindre un blason"}</span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,.pdf"
                  onChange={handleCrestUpload}
                  className="hidden"
                />
              </label>
            </div>

            <label className="flex items-start gap-2.5 bg-[#faf8f5] border border-[#e8d6ad] rounded-lg p-3.5 text-xs text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={wantWhatsappProof}
                onChange={(e) => setWantWhatsappProof(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                <strong>Valider un Bon à Graver (aperçu) sur WhatsApp</strong> avant que l&apos;atelier
                ne lance la gravure définitive de la pièce.
              </span>
            </label>
          </div>
        )}

        {/* STEP 4: CONTACT & SUMMARY */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Nom complet *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex. Dr. Alain Kouam"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Téléphone / WhatsApp (pour Bon à Graver) *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+237 6XX XX XX XX"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Cabinet / École / Ordre / Unité
                </label>
                <input
                  type="text"
                  value={organizationOrSchool}
                  onChange={(e) => setOrganizationOrSchool(e.target.value)}
                  placeholder="Ex. CHU, Barreau, EMIA, Polytechnique..."
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Adresse e-mail (optionnel)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="nom@domaine.com"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Ville de remise *
                </label>
                <input
                  type="text"
                  required
                  value={deliveryCity}
                  onChange={(e) => setDeliveryCity(e.target.value)}
                  placeholder="Ex. Douala, Yaoundé..."
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                  Adresse / Lieu de remise *
                </label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Quartier, cabinet ou siège"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                Précisions complémentaires (optionnel)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Date de cérémonie, préférence de livraison..."
                className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b58b38] mb-3">
                Récapitulatif de votre dossier sur mesure
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Mode</dt>
                  <dd className="font-semibold text-gray-900">
                    {mode === "PROMOTION" ? `Promotion (${quantity} pcs)` : `Individuel (${quantity} pc)`}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Finition</dt>
                  <dd className="font-semibold text-gray-900">{metalColor}</dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Matière</dt>
                  <dd className="font-semibold text-gray-900">{materialChoice}</dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Taille</dt>
                  <dd className="font-semibold text-gray-900">{sizeSpec}</dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Emblème</dt>
                  <dd className="font-semibold text-gray-900">{emblemChoice}</dd>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-1.5">
                  <dt className="text-gray-500">Gravure</dt>
                  <dd className="font-semibold text-gray-900">
                    {previewEngravingLine || "Standard"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </div>

      {/* Footer Nav */}
      <div className="mt-6 pt-5 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStep((s) => (s === 4 ? 3 : s === 3 ? 2 : 1));
              }}
              className="inline-flex items-center gap-2 border border-gray-300 hover:border-black bg-white text-gray-800 text-xs sm:text-sm font-medium px-5 py-2.5 rounded-lg transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Précédent</span>
            </button>
          ) : (
            <span className="text-xs text-gray-400">Étape 1 sur 4 • Sans paiement en ligne</span>
          )}
        </div>

        <div className="ml-auto">
          {step < 4 ? (
            <button
              type="button"
              onClick={() => goToStep((step + 1) as 2 | 3 | 4)}
              className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold px-7 py-2.5 rounded-lg transition cursor-pointer"
            >
              <span>Suivant</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold px-7 py-2.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
            >
              <span>
                {submitting
                  ? "Enregistrement..."
                  : mode === "PROMOTION"
                  ? "Soumettre le dossier promotion"
                  : "Valider mon dossier sur mesure"}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </form>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Check,
  Upload,
  FileText,
  PackageCheck,
  CalendarClock,
  Phone,
  Search,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import { buildWhatsAppLink } from "@/lib/utils";
import { trackLead } from "@/lib/analytics";

interface CorporateFormClientProps {
  corporateCategories: string[];
  initialType?: "ECHANTILLON" | "DEVIS" | "DEVIS_ET_ECHANTILLON";
  initialCategory?: string;
  initialProfession?: string;
  whatsappNumber?: string;
}

export function CorporateFormClient({
  corporateCategories,
  initialType = "DEVIS_ET_ECHANTILLON",
  initialCategory = "",
  initialProfession = "",
  whatsappNumber,
}: CorporateFormClientProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [requestType, setRequestType] = useState<"ECHANTILLON" | "DEVIS" | "DEVIS_ET_ECHANTILLON">(
    initialType
  );
  const [sampleType, setSampleType] = useState<"RDV_SIEGE" | "GENERIQUE" | "PROTOTYPE_LOGO">(
    "RDV_SIEGE"
  );

  const allGammes = [
    ...corporateCategories,
    "Chevalières / Bijoux de promotion",
    "Autre création sur mesure",
  ];

  // Multi-gamme selection map: gammeName -> quantity
  const defaultGamme = initialCategory || corporateCategories[0] || "Pin's & insignes";
  const [selectedMap, setSelectedMap] = useState<Record<string, number>>({
    [defaultGamme]: 50,
  });

  const [targetDate, setTargetDate] = useState("");
  const [meetingSlot, setMeetingSlot] = useState("");
  const [logoFileUrl, setLogoFileUrl] = useState("");
  const [logoFileName, setLogoFileName] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [details, setDetails] = useState(
    initialProfession
      ? `Demande liée à la corporation / promotion : ${initialProfession}. `
      : ""
  );

  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const needsSample = requestType === "ECHANTILLON" || requestType === "DEVIS_ET_ECHANTILLON";

  const selectedItems = Object.entries(selectedMap)
    .filter(([, qty]) => qty > 0)
    .map(([name, quantity]) => ({ name, quantity }));

  const totalEstimatedQty = selectedItems.reduce((sum, it) => sum + it.quantity, 0);
  const summaryCategoryLabel = selectedItems.map((it) => it.name).join(" + ");

  const toggleGamme = (gamme: string) => {
    setError(null);
    setSelectedMap((prev) => {
      const next = { ...prev };
      if (next[gamme] !== undefined) {
        delete next[gamme];
      } else {
        next[gamme] = 30;
      }
      return next;
    });
  };

  const updateGammeQty = (gamme: string, qty: number) => {
    setSelectedMap((prev) => ({ ...prev, [gamme]: Math.max(1, qty) }));
  };

  const validateStep1 = (): string | null => {
    if (selectedItems.length === 0) {
      return "Veuillez sélectionner au moins une gamme corporate pour votre brief.";
    }
    if (totalEstimatedQty < 1) {
      return "Veuillez indiquer une quantité estimée valide.";
    }
    return null;
  };

  const validateStep2 = (): string | null => {
    if (needsSample && !deliveryCity.trim()) {
      return sampleType === "RDV_SIEGE"
        ? "Veuillez indiquer la ville de votre siège pour le rendez-vous."
        : "Veuillez indiquer la ville de remise de l'échantillon.";
    }
    if (details.trim().length < 10) {
      return "Veuillez décrire brièvement votre projet ou finitions souhaitées (10 caractères min.).";
    }
    return null;
  };

  const validateStep3 = (): string | null => {
    if (companyName.trim().length < 2) return "Indiquez le nom de votre entreprise ou institution.";
    if (contactName.trim().length < 2) return "Indiquez le nom du responsable.";
    if (!email.includes("@")) return "Veuillez saisir une adresse e-mail professionnelle valide.";
    if (phone.trim().length < 6) return "Veuillez saisir un numéro de téléphone ou WhatsApp valide.";
    return null;
  };

  const goToStep = (target: 1 | 2 | 3) => {
    setError(null);
    if (target >= 2) {
      const err1 = validateStep1();
      if (err1) {
        setStep(1);
        setError(err1);
        return;
      }
    }
    if (target === 3) {
      const err2 = validateStep2();
      if (err2) {
        setStep(2);
        setError(err2);
        return;
      }
    }
    setStep(target);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        setError(data.error || "Erreur lors de l'envoi du logo.");
        return;
      }
      setLogoFileUrl(data.url);
      setLogoFileName(file.name);
    } catch {
      setError("Impossible de téléverser le fichier.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const err1 = validateStep1();
    if (err1) {
      setStep(1);
      setError(err1);
      return;
    }
    const err2 = validateStep2();
    if (err2) {
      setStep(2);
      setError(err2);
      return;
    }
    const err3 = validateStep3();
    if (err3) {
      setStep(3);
      setError(err3);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestType,
          sampleType: needsSample ? sampleType : null,
          companyName,
          contactName,
          email,
          phone,
          corporateCategory: summaryCategoryLabel,
          selectedItems,
          professionSlug: initialProfession || "",
          estimatedQty: totalEstimatedQty,
          targetDate,
          meetingSlot: needsSample && sampleType === "RDV_SIEGE" ? meetingSlot : "",
          deliveryCity: needsSample ? deliveryCity : "",
          deliveryAddress: needsSample ? deliveryAddress : "",
          details,
          logoFileUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'envoi de votre demande.");
        return;
      }

      setSubmittedRef(data.quote.reference);
      trackLead({
        leadType: "CORPORATE",
        reference: data.quote.reference,
      });
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    const waMsg = [
      `Bonjour DB Industrie, je viens de soumettre un dossier corporate (${submittedRef}).`,
      `Objet : ${requestType.replaceAll("_", " ")}`,
      `Organisation : ${companyName} (${contactName})`,
      ...selectedItems.map((it) => `- ${it.name} : ${it.quantity} pcs`),
      needsSample && sampleType === "RDV_SIEGE"
        ? `Demande de RDV présentation échantillons au siège (${deliveryCity})`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm">
        <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          DOSSIER CORPORATE ENREGISTRÉ
        </p>
        <h3 className="font-serif-title text-2xl font-bold text-gray-900 mt-1">
          Brief {submittedRef} transmis à DB Industrie
        </h3>
        <p className="text-sm text-gray-600 mt-2 max-w-lg mx-auto">
          Notre responsable comptes corporate vous recontacte sous 24h ouvrées pour organiser{" "}
          {needsSample && sampleType === "RDV_SIEGE"
            ? "votre rendez-vous de présentation d'échantillons au siège et "
            : needsSample
            ? "la remise de votre échantillon et "
            : ""}
          votre proposition chiffrée.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppLink(waMsg, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-3 rounded-lg transition"
          >
            <Phone className="w-4 h-4" strokeWidth={1.75} />
            <span>Échanger sur WhatsApp</span>
          </a>
          <Link
            href={`/suivi?ref=${encodeURIComponent(submittedRef)}`}
            className="inline-flex items-center gap-2 border border-gray-300 hover:border-black text-gray-900 text-xs font-medium px-5 py-3 rounded-lg transition"
          >
            <Search className="w-4 h-4" strokeWidth={1.75} />
            <span>Suivre mon dossier</span>
          </Link>
        </div>
      </div>
    );
  }

  const tabs: { id: 1 | 2 | 3; label: string }[] = [
    { id: 1, label: "Étape 1 – Brief Multi-gammes" },
    { id: 2, label: "Étape 2 – Logo & Échantillon" },
    { id: 3, label: "Étape 3 – Vos coordonnées" },
  ];

  const sampleModeLabel =
    sampleType === "RDV_SIEGE"
      ? "RDV présentation d'échantillons au siège"
      : sampleType === "PROTOTYPE_LOGO"
      ? "Prototype gravé avec votre logo"
      : "Kit d'échantillons d'atelier";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-gray-200 rounded-xl p-5 sm:p-8 shadow-sm"
    >
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38] mb-1">
          PORTAIL PROJET B2B • DB INDUSTRIE
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
          Constituer votre brief corporate &amp; échantillons
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Sélectionnez une ou plusieurs gammes dans un même dossier, demandez une présentation
          d&apos;échantillons au siège ou un prototype gravé à votre logo.
        </p>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-4 sm:mt-6 bg-[#f8f9fa] border border-gray-200/80 rounded-xl p-3 sm:p-6">
        {/* 3-Tab Stepper (horizontal compact on mobile) */}
        <div className="grid grid-cols-3 bg-[#f1f2f4] rounded-lg overflow-hidden border border-gray-200/70 mb-4 sm:mb-6">
          {tabs.map((tab) => {
            const active = step === tab.id;
            const completed = step > tab.id;
            const shortLabel =
              tab.id === 1 ? "1. Brief" : tab.id === 2 ? "2. Logo" : "3. Contact";
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => goToStep(tab.id)}
                className={`py-2.5 sm:py-3 px-1.5 sm:px-4 text-[11px] sm:text-sm text-center transition cursor-pointer flex items-center justify-center gap-1 sm:gap-2 ${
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

        {/* STEP 1 – MULTI-GAMMES BRIEF & SAMPLE MODE */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                Objet de votre demande <span className="text-red-600">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  {
                    value: "ECHANTILLON" as const,
                    label: "Kit Échantillons / Prototype",
                    desc: "Évaluer nos finitions avant décision",
                    icon: PackageCheck,
                  },
                  {
                    value: "DEVIS_ET_ECHANTILLON" as const,
                    label: "Devis + Échantillons",
                    desc: "Chiffrage série et pièces test",
                    icon: FileText,
                  },
                  {
                    value: "DEVIS" as const,
                    label: "Appel à devis direct",
                    desc: "Proposition chiffrée sur cahier des charges",
                    icon: FileText,
                  },
                ].map((opt) => {
                  const active = requestType === opt.value;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRequestType(opt.value)}
                      className={`text-left p-3.5 rounded-lg border transition cursor-pointer ${
                        active
                          ? "border-black bg-white shadow-xs"
                          : "border-gray-200 bg-white/70 hover:border-gray-400"
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
                        <Icon
                          className={`w-4 h-4 ${active ? "text-[#b58b38]" : "text-gray-400"}`}
                          strokeWidth={1.75}
                        />
                        <span>{opt.label}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {needsSample && (
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  Modalité d&apos;échantillonnage souhaitée
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSampleType("RDV_SIEGE")}
                    className={`p-3.5 rounded-lg border text-left text-xs cursor-pointer transition ${
                      sampleType === "RDV_SIEGE"
                        ? "border-black bg-white font-semibold"
                        : "border-gray-200 bg-white/70 text-gray-600 hover:border-gray-400"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-gray-900 font-bold">
                      <CalendarClock className="w-3.5 h-3.5 text-[#b58b38]" />
                      RDV avec échantillons au siège
                    </span>
                    <span className="block text-[11px] font-normal text-gray-500 mt-1">
                      Un conseiller présente la valisette d&apos;échantillons dans vos locaux.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSampleType("GENERIQUE")}
                    className={`p-3.5 rounded-lg border text-left text-xs cursor-pointer transition ${
                      sampleType === "GENERIQUE"
                        ? "border-black bg-white font-semibold"
                        : "border-gray-200 bg-white/70 text-gray-600 hover:border-gray-400"
                    }`}
                  >
                    <span className="font-bold text-gray-900">Envoi d&apos;échantillon d&apos;atelier</span>
                    <span className="block text-[11px] font-normal text-gray-500 mt-1">
                      Réception d&apos;une pièce test acier 316L / dorure et écrin.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSampleType("PROTOTYPE_LOGO")}
                    className={`p-3.5 rounded-lg border text-left text-xs cursor-pointer transition ${
                      sampleType === "PROTOTYPE_LOGO"
                        ? "border-black bg-white font-semibold"
                        : "border-gray-200 bg-white/70 text-gray-600 hover:border-gray-400"
                    }`}
                  >
                    <span className="font-bold text-gray-900">Prototype gravé à votre logo</span>
                    <span className="block text-[11px] font-normal text-gray-500 mt-1">
                      Usinage d&apos;un prototype personnalisé avant validation de série.
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Multi-gamme selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs sm:text-sm font-semibold text-gray-900">
                  Sélectionnez une ou plusieurs gammes <span className="text-red-600">*</span>
                </label>
                <span className="text-xs font-semibold text-[#b58b38]">
                  {selectedItems.length} gamme(s) • {totalEstimatedQty} pcs au total
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {allGammes.map((gamme) => {
                  const checked = selectedMap[gamme] !== undefined;
                  return (
                    <div
                      key={gamme}
                      className={`p-3 rounded-lg border flex items-center justify-between gap-3 transition ${
                        checked
                          ? "bg-white border-black"
                          : "bg-white/60 border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <label className="flex items-center gap-2.5 text-xs font-medium text-gray-900 cursor-pointer flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleGamme(gamme)}
                        />
                        <span className="truncate">{gamme}</span>
                      </label>
                      {checked && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[11px] text-gray-500">Qté</span>
                          <input
                            type="number"
                            min={1}
                            max={100000}
                            value={selectedMap[gamme]}
                            onChange={(e) => updateGammeQty(gamme, Number(e.target.value))}
                            className="w-20 text-xs text-center font-semibold px-2 py-1 border border-gray-300 rounded focus:outline-none focus:border-black"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                Échéance / Date de cérémonie ou événement (optionnel)
              </label>
              <input
                type="text"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                placeholder="Ex. Juin 2026, Assemblée générale, Remise de médailles..."
                className="w-full bg-white border border-gray-200 hover:border-gray-300 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
              />
            </div>
          </div>
        )}

        {/* STEP 2 – LOGO, PRÉCISIONS & LOGISTIQUE ÉCHANTILLON / RDV */}
        {step === 2 && (
          <div className="space-y-5">
            {needsSample && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    {sampleType === "RDV_SIEGE"
                      ? "Ville de votre siège *"
                      : "Ville de remise de l'échantillon *"}
                  </label>
                  <input
                    type="text"
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    placeholder="Ex. Douala, Yaoundé, Libreville..."
                    className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                    Adresse / Siège / Direction destinataire
                  </label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Quartier, immeuble, service"
                    className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
                  />
                </div>
              </div>
            )}

            {needsSample && sampleType === "RDV_SIEGE" && (
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  Créneau souhaité pour la présentation d&apos;échantillons au siège
                </label>
                <input
                  type="text"
                  value={meetingSlot}
                  onChange={(e) => setMeetingSlot(e.target.value)}
                  placeholder="Ex. Mardi ou jeudi matin entre 9h et 12h"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
                />
              </div>
            )}

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                Logo, blason ou charte graphique (PNG, JPG, WebP, PDF — max 5 Mo)
              </label>
              <div className="bg-white border border-dashed border-gray-300 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-gray-600">
                  {logoFileUrl ? (
                    <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                      <Check className="w-4 h-4" />
                      Fichier joint : {logoFileName || "Logo téléversé"}
                    </span>
                  ) : (
                    <span>Joignez votre logo pour un devis ou prototype gravé précis.</span>
                  )}
                </div>
                <label className="inline-flex items-center gap-2 border border-gray-300 hover:border-black bg-[#faf8f5] px-4 py-2 rounded-lg text-xs font-semibold text-gray-900 cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5 text-[#b58b38]" strokeWidth={1.75} />
                  <span>{uploading ? "Envoi..." : logoFileUrl ? "Remplacer" : "Joindre un fichier"}</span>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg,.webp,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                Précisions sur votre besoin &amp; finitions <span className="text-red-600">*</span>
              </label>
              <textarea
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Précisez la finition souhaitée (acier 316L, dorure or 18K), gravures nominatives, type d'écrin logotypé..."
                className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
              />
            </div>
          </div>
        )}

        {/* STEP 3 – COORDONNÉES & RÉCAPITULATIF MULTI-GAMMES */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  Entreprise / Institution / Ministère <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Nom de votre organisation"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  Interlocuteur &amp; fonction <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Ex. Responsable Protocole / DRH"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  E-mail professionnel <span className="text-red-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@organisation.com"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-900 mb-2">
                  Téléphone / WhatsApp <span className="text-red-600">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+237 6XX XX XX XX"
                  className="w-full bg-white border border-gray-200 focus:border-black focus:outline-none rounded-lg px-4 py-3 text-sm text-gray-800"
                />
              </div>
            </div>

            {/* Multi-gamme Summary */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b58b38]">
                Récapitulatif de votre brief DB Industrie
              </p>

              <div className="divide-y divide-gray-100 text-xs">
                {selectedItems.map((it) => (
                  <div key={it.name} className="py-1.5 flex justify-between">
                    <span className="font-medium text-gray-800">{it.name}</span>
                    <span className="font-bold text-gray-900">{it.quantity} pcs</span>
                  </div>
                ))}
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 pt-2 border-t border-gray-100 text-xs">
                {needsSample && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Échantillon</dt>
                    <dd className="font-semibold text-gray-900">{sampleModeLabel}</dd>
                  </div>
                )}
                {deliveryCity && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Ville</dt>
                    <dd className="font-semibold text-gray-900">{deliveryCity}</dd>
                  </div>
                )}
                {meetingSlot && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Créneau RDV</dt>
                    <dd className="font-semibold text-gray-900">{meetingSlot}</dd>
                  </div>
                )}
                {targetDate && (
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Échéance</dt>
                    <dd className="font-semibold text-gray-900">{targetDate}</dd>
                  </div>
                )}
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
                setStep((s) => (s === 3 ? 2 : 1));
              }}
              className="inline-flex items-center gap-2 border border-gray-300 hover:border-black bg-white text-gray-800 text-xs sm:text-sm font-medium px-5 py-2.5 rounded-lg transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              <span>Précédent</span>
            </button>
          ) : (
            <span className="text-xs text-gray-400">Étape 1 sur 3 • Aucun engagement en ligne</span>
          )}
        </div>

        <div className="ml-auto">
          {step < 3 ? (
            <button
              type="button"
              onClick={() => goToStep(step === 1 ? 2 : 3)}
              className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold px-7 py-2.5 rounded-lg transition cursor-pointer"
            >
              <span>Suivant</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold px-7 py-2.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
            >
              <span>
                {submitting
                  ? "Envoi en cours..."
                  : sampleType === "RDV_SIEGE" && needsSample
                  ? "Demander mon RDV & échantillons"
                  : requestType === "ECHANTILLON"
                  ? "Envoyer ma demande d'échantillons"
                  : "Transmettre mon brief corporate"}
              </span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

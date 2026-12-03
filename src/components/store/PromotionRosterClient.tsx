"use client";

import { useState } from "react";
import {
  Users,
  Plus,
  Upload,
  Copy,
  Check,
  Ruler,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
} from "lucide-react";
import { SizeGuideModal } from "./SizeGuideModal";

export interface PublicRosterMember {
  id: string;
  memberName: string;
  titleOrGrade: string | null;
  sizeSpec: string;
  engravingText: string;
  maskedPhone: string | null;
  depositPaid: boolean;
  createdAt: string;
}

interface PromotionRosterClientProps {
  token: string;
  reference: string;
  professionName: string;
  organizationOrSchool: string | null;
  productName: string;
  targetQty: number;
  metalColor: string;
  materialChoice: string;
  emblemChoice: string;
  promotionYear: string | null;
  status: string;
  initialMembers: PublicRosterMember[];
}

const DEFAULT_SIZES = [
  "Taille 50",
  "Taille 52",
  "Taille 54",
  "Taille 56",
  "Taille 58",
  "Taille 60",
  "Taille 62",
  "Taille 64",
  "Taille 66",
  "Taille 68",
  "Chaîne 50 cm",
  "Chaîne 55 cm",
  "Bracelet Standard",
  "Sur mesure (atelier)",
];

function parseCsvRows(raw: string) {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const parsed: {
    memberName: string;
    titleOrGrade: string;
    sizeSpec: string;
    engravingText: string;
    phone: string;
  }[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Skip header row if detected
    if (
      i === 0 &&
      (line.toLowerCase().includes("nom") || line.toLowerCase().includes("membre")) &&
      line.toLowerCase().includes("taille")
    ) {
      continue;
    }

    const sep = line.includes(";") ? ";" : line.includes("\t") ? "\t" : ",";
    const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ""));

    if (cols.length >= 3 && cols[0].length >= 2) {
      // Expected columns: Nom ; Titre/Grade ; Taille ; Gravure ; Telephone
      // Or minimal 3 cols: Nom ; Taille ; Gravure
      if (cols.length >= 4) {
        parsed.push({
          memberName: cols[0],
          titleOrGrade: cols[1] || "",
          sizeSpec: cols[2] || "Standard",
          engravingText: cols[3] || cols[0],
          phone: cols[4] || "",
        });
      } else {
        parsed.push({
          memberName: cols[0],
          titleOrGrade: "",
          sizeSpec: cols[1] || "Standard",
          engravingText: cols[2] || cols[0],
          phone: "",
        });
      }
    }
  }

  return parsed;
}

export function PromotionRosterClient({
  token,
  reference,
  professionName,
  organizationOrSchool,
  productName,
  targetQty,
  metalColor,
  materialChoice,
  emblemChoice,
  promotionYear,
  status,
  initialMembers,
}: PromotionRosterClientProps) {
  const [members, setMembers] = useState<PublicRosterMember[]>(initialMembers);
  const [activeTab, setActiveTab] = useState<"SINGLE" | "CSV">("SINGLE");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Single member form
  const [titleOrGrade, setTitleOrGrade] = useState("");
  const [memberName, setMemberName] = useState("");
  const [sizeSpec, setSizeSpec] = useState("Taille 58");
  const [engravingText, setEngravingText] = useState("");
  const [phone, setPhone] = useState("");

  // CSV bulk import
  const [csvText, setCsvText] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isClosed = status === "LIVRE" || status === "ANNULE";
  const progressPct = Math.min(100, Math.round((members.length / Math.max(1, targetQty)) * 100));

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (memberName.trim().length < 2) {
      setError("Veuillez indiquer votre nom complet.");
      return;
    }
    const finalEngraving =
      engravingText.trim() ||
      [titleOrGrade.trim(), memberName.trim(), promotionYear].filter(Boolean).join(" • ");

    setSubmitting(true);
    try {
      const res = await fetch(`/api/promotion/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member: {
            memberName: memberName.trim(),
            titleOrGrade: titleOrGrade.trim(),
            sizeSpec,
            engravingText: finalEngraving,
            phone: phone.trim(),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'enregistrer votre inscription.");
        return;
      }
      setMembers(data.members);
      setMemberName("");
      setEngravingText("");
      setPhone("");
      setSuccessMsg("Votre taille et votre gravure ont bien été ajoutées à la liste officielle.");
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  };

  const parsedPreview = parseCsvRows(csvText);

  const handleBulkImport = async () => {
    setError(null);
    setSuccessMsg(null);
    if (parsedPreview.length === 0) {
      setError(
        "Aucune ligne valide détectée. Utilisez le format : Nom ; Titre ; Taille ; Gravure ; Téléphone"
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/promotion/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ members: parsedPreview }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'import CSV.");
        return;
      }
      setMembers(data.members);
      setCsvText("");
      setSuccessMsg(`${data.addedCount} membre(s) importé(s) avec succès dans le dossier.`);
    } catch {
      setError("Erreur réseau lors de l'import.");
    } finally {
      setSubmitting(false);
    }
  };

  const shareText = `Inscription officielle *${productName}* (${professionName}${
    organizationOrSchool ? ` — ${organizationOrSchool}` : ""
  }) — Dossier ${reference}.\nChaque membre peut renseigner sa taille exacte et sa gravure individuelle ici : ${
    typeof window !== "undefined" ? window.location.href : ""
  }`;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-[#141414] text-white rounded-2xl p-6 sm:p-8 border border-neutral-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold bg-[#c59a3f] text-black px-2.5 py-0.5 rounded">
                {reference}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#d7aa52]">
                PORTAIL OFFICIEL DE PROMOTION • {professionName}
              </span>
            </div>
            <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-white">
              {productName}
              {organizationOrSchool ? ` — ${organizationOrSchool}` : ""}
            </h1>
            <p className="text-xs text-neutral-300">
              Spécifications collectives : <strong>{metalColor}</strong> •{" "}
              <strong>{materialChoice}</strong> • Emblème : <strong>{emblemChoice}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-700 text-xs font-semibold px-4 py-2.5 rounded-lg transition cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Lien copié</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#d7aa52]" />
                  <span>Copier le lien promotion</span>
                </>
              )}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#c59a3f] hover:bg-[#b58b38] text-black text-xs font-bold px-4 py-2.5 rounded-lg transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Partager au groupe WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 pt-5 border-t border-neutral-800">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-neutral-300 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#d7aa52]" />
              <strong>{members.length}</strong> membre(s) inscrit(s) sur{" "}
              <strong>{targetQty}</strong> prévus
            </span>
            <span className="font-mono font-bold text-[#d7aa52]">{progressPct}%</span>
          </div>
          <div className="w-full h-2 bg-neutral-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#c59a3f] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Registration Form or Closed Notice */}
      {isClosed ? (
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-center text-sm text-gray-600">
          Ce dossier de promotion est désormais clôturé auprès de l&apos;atelier.
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("SINGLE");
                  setError(null);
                  setSuccessMsg(null);
                }}
                className={`text-xs font-semibold px-4 py-2 rounded-lg border transition cursor-pointer ${
                  activeTab === "SINGLE"
                    ? "bg-black text-white border-black"
                    : "bg-[#faf8f5] text-gray-700 border-gray-200 hover:border-black"
                }`}
              >
                1. Inscription individuelle (Membre)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("CSV");
                  setError(null);
                  setSuccessMsg(null);
                }}
                className={`text-xs font-semibold px-4 py-2 rounded-lg border transition cursor-pointer ${
                  activeTab === "CSV"
                    ? "bg-black text-white border-black"
                    : "bg-[#faf8f5] text-gray-700 border-gray-200 hover:border-black"
                }`}
              >
                2. Import CSV / Excel (Délégué)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSizeGuideOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b58b38] hover:text-black cursor-pointer"
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>Consulter le Guide des tailles</span>
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === "SINGLE" ? (
            <form onSubmit={handleSingleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-gray-800">
                    Titre / Grade (optionnel)
                  </span>
                  <input
                    type="text"
                    value={titleOrGrade}
                    onChange={(e) => setTitleOrGrade(e.target.value)}
                    placeholder="Ex: Dr, Me, Ing., Capitaine..."
                    className="mt-1 w-full text-xs px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-gray-800">
                    Nom &amp; Prénom du membre *
                  </span>
                  <input
                    type="text"
                    required
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="Ex: Ngono Jean-Paul"
                    className="mt-1 w-full text-xs px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="text-xs font-semibold text-gray-800">Taille exacte *</span>
                  <select
                    value={sizeSpec}
                    onChange={(e) => setSizeSpec(e.target.value)}
                    className="mt-1 w-full text-xs px-3.5 py-2.5 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
                  >
                    {DEFAULT_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-gray-800">
                    Texte exact à graver sur votre pièce *
                  </span>
                  <input
                    type="text"
                    value={engravingText}
                    onChange={(e) => setEngravingText(e.target.value)}
                    placeholder="Ex: Dr J.P. NGONO • Promo 2026"
                    className="mt-1 w-full text-xs px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-gray-800">
                    Téléphone / WhatsApp (optionnel)
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ex: 699 00 00 00"
                    className="mt-1 w-full text-xs px-3.5 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                  />
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-6 py-3 rounded-lg transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{submitting ? "Enregistrement..." : "Ajouter mon inscription"}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-4 text-xs text-gray-700 space-y-1.5">
                <p className="font-semibold text-gray-900">
                  Format attendu (1 membre par ligne, séparé par point-virgule ou virgule) :
                </p>
                <p className="font-mono text-[11px] bg-white border border-gray-200 rounded px-3 py-2">
                  Nom complet ; Titre ou Grade ; Taille ; Texte à graver ; Téléphone
                </p>
                <p className="text-[11px] text-gray-500">
                  Exemple : <code>Mbarga Alain ; Dr ; Taille 60 ; Dr A. MBARGA - Promo 2026 ; 699112233</code>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 bg-white border border-gray-300 hover:border-black text-gray-900 text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5 text-[#b58b38]" />
                  <span>Charger un fichier .csv</span>
                  <input
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleCsvFileUpload}
                    className="hidden"
                  />
                </label>
                {parsedPreview.length > 0 && (
                  <span className="text-xs font-semibold text-emerald-700">
                    {parsedPreview.length} ligne(s) prête(s) à importer
                  </span>
                )}
              </div>

              <textarea
                rows={5}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={`Mbarga Alain ; Dr ; Taille 60 ; Dr A. MBARGA ; 699112233\nKamga Clarisse ; Dr ; Taille 54 ; Dr C. KAMGA ; 677445566`}
                className="w-full font-mono text-xs p-3.5 border border-gray-300 rounded-xl focus:outline-none focus:border-black"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={submitting || parsedPreview.length === 0}
                  onClick={handleBulkImport}
                  className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 disabled:opacity-50 text-white text-xs font-semibold px-6 py-3 rounded-lg transition cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {submitting
                      ? "Import en cours..."
                      : `Importer ${parsedPreview.length} membre(s)`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Live Roster Table */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="font-serif-title text-lg font-bold text-gray-900">
              Liste nominative enregistrée ({members.length})
            </h2>
            <p className="text-[11px] text-gray-500">
              Vérifiez l&apos;orthographe exacte de votre gravure individuelle avant lancement atelier.
            </p>
          </div>
        </div>

        {members.length === 0 ? (
          <div className="p-10 text-center text-xs text-gray-500">
            Aucun membre inscrit pour le moment. Soyez le premier à renseigner votre taille et votre gravure ci-dessus.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#faf8f5] border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">#</th>
                  <th className="text-left px-4 py-3 font-semibold">Membre</th>
                  <th className="text-left px-4 py-3 font-semibold">Taille choisie</th>
                  <th className="text-left px-4 py-3 font-semibold">Gravure individuelle</th>
                  <th className="text-left px-4 py-3 font-semibold">Contact</th>
                  <th className="text-right px-4 py-3 font-semibold">Cotisation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {members.map((m, index) => (
                  <tr key={m.id} className="hover:bg-[#faf8f5]/60">
                    <td className="px-4 py-3 font-mono text-gray-400">{index + 1}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">
                      {m.titleOrGrade ? `${m.titleOrGrade} ` : ""}
                      {m.memberName}
                    </td>
                    <td className="px-4 py-3">
                      <span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded font-medium">
                        {m.sizeSpec}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-gray-800">{m.engravingText}</td>
                    <td className="px-4 py-3 text-gray-500 font-mono">
                      {m.maskedPhone || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {m.depositPaid ? (
                        <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">
                          Validée
                        </span>
                      ) : (
                        <span className="text-[11px] text-gray-400">En attente</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <SizeGuideModal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </div>
  );
}

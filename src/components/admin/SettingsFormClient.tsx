"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Upload, Save, CheckCircle2, Plus, Trash2, Shield, Truck, Globe, Store } from "lucide-react";
import { formatXaf } from "@/lib/utils";

interface DeliveryZoneRow {
  id: string;
  city: string;
  feeXaf: number;
  estimatedDelay: string;
  sortOrder: number;
}

type StaffRoleType = "ADMIN" | "STAFF" | "COMMERCIAL" | "ATELIER" | "LOGISTIQUE";

interface TeamMemberRow {
  id: string;
  name: string;
  email: string;
  role: StaffRoleType;
  createdAt: string;
}

interface AuditLogRow {
  id: string;
  actorName: string;
  action: string;
  targetType: string;
  targetRef: string | null;
  details: string | null;
  createdAt: string;
}

interface SettingsFormProps {
  currentUserId: string;
  currentUserRole: StaffRoleType;
  initial: {
    brandName: string;
    logoUrl: string;
    whatsappNumber: string;
    contactEmail: string;
    contactPhone: string;
    atelierCity: string;
    deliveryNote: string;
    rccmNumber: string;
    niuNumber: string;
    freeShippingThresholdXaf: number;
    defaultDeliveryFeeXaf: number;
    velvetBoxFeeXaf: number;
    giftBoxFeeXaf: number;
    gscVerification: string;
    gaMeasurementId: string;
    metaPixelId: string;
  };
  zones: DeliveryZoneRow[];
  team: TeamMemberRow[];
  auditLogs?: AuditLogRow[];
}

export function SettingsFormClient({
  currentUserId,
  currentUserRole,
  initial,
  zones,
  team,
  auditLogs = [],
}: SettingsFormProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"maison" | "livraison" | "seo" | "equipe">("maison");

  // Store settings state
  const [brandName, setBrandName] = useState(initial.brandName);
  const [logoUrl, setLogoUrl] = useState(initial.logoUrl);
  const [whatsappNumber, setWhatsappNumber] = useState(initial.whatsappNumber);
  const [contactEmail, setContactEmail] = useState(initial.contactEmail);
  const [contactPhone, setContactPhone] = useState(initial.contactPhone);
  const [atelierCity, setAtelierCity] = useState(initial.atelierCity);
  const [deliveryNote, setDeliveryNote] = useState(initial.deliveryNote);
  const [rccmNumber, setRccmNumber] = useState(initial.rccmNumber);
  const [niuNumber, setNiuNumber] = useState(initial.niuNumber);
  const [freeShippingThresholdXaf, setFreeShippingThresholdXaf] = useState(
    initial.freeShippingThresholdXaf
  );
  const [defaultDeliveryFeeXaf, setDefaultDeliveryFeeXaf] = useState(initial.defaultDeliveryFeeXaf);
  const [velvetBoxFeeXaf, setVelvetBoxFeeXaf] = useState(initial.velvetBoxFeeXaf);
  const [giftBoxFeeXaf, setGiftBoxFeeXaf] = useState(initial.giftBoxFeeXaf);
  const [gscVerification, setGscVerification] = useState(initial.gscVerification);
  const [gaMeasurementId, setGaMeasurementId] = useState(initial.gaMeasurementId);
  const [metaPixelId, setMetaPixelId] = useState(initial.metaPixelId);

  // Delivery Zone creation state
  const [newCity, setNewCity] = useState("");
  const [newFee, setNewFee] = useState(2000);
  const [newDelay, setNewDelay] = useState("24h - 48h");

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // New team member state
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [staffRole, setStaffRole] = useState<StaffRoleType>("COMMERCIAL");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur d'envoi du logo.");
        return;
      }
      setLogoUrl(data.url);
    } finally {
      setUploading(false);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandName,
          logoUrl,
          whatsappNumber,
          contactEmail,
          contactPhone,
          atelierCity,
          deliveryNote,
          rccmNumber,
          niuNumber,
          freeShippingThresholdXaf: Number(freeShippingThresholdXaf),
          defaultDeliveryFeeXaf: Number(defaultDeliveryFeeXaf),
          velvetBoxFeeXaf: Number(velvetBoxFeeXaf),
          giftBoxFeeXaf: Number(giftBoxFeeXaf),
          gscVerification,
          gaMeasurementId,
          metaPixelId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'enregistrer.");
        return;
      }
      setMessage("Paramètres enregistrés et appliqués sur la boutique.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const addZone = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/delivery-zones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        city: newCity,
        feeXaf: Number(newFee),
        estimatedDelay: newDelay,
        sortOrder: zones.length + 1,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Impossible d'ajouter cette ville.");
      return;
    }
    setNewCity("");
    setNewFee(2000);
    setMessage("Zone de livraison ajoutée.");
    router.refresh();
  };

  const deleteZone = async (id: string) => {
    await fetch(`/api/admin/delivery-zones/${id}`, { method: "DELETE" });
    router.refresh();
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/account/password", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Impossible de modifier le mot de passe.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setMessage("Mot de passe mis à jour avec succès.");
  };

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: staffName,
        email: staffEmail,
        password: staffPassword,
        role: staffRole,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Impossible de créer ce compte.");
      return;
    }
    setStaffName("");
    setStaffEmail("");
    setStaffPassword("");
    setMessage("Compte collaborateur créé.");
    router.refresh();
  };

  const deleteMember = async (id: string) => {
    if (!confirm("Supprimer ce compte collaborateur ?")) return;
    const res = await fetch(`/api/admin/team/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Suppression impossible.");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "maison" as const, label: "Logo & Maison", icon: Store },
          { id: "livraison" as const, label: "Livraison & Options", icon: Truck },
          { id: "seo" as const, label: "SEO & Tracking", icon: Globe },
          { id: "equipe" as const, label: "Sécurité & Équipe", icon: Shield },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setError(null);
                setMessage(null);
              }}
              className={`inline-flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-lg border cursor-pointer transition ${
                tab === t.id
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-700 border-gray-200 hover:border-black"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {message && (
        <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* TAB 1: MAISON & LOGO */}
      {tab === "maison" && (
        <form onSubmit={saveSettings} className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="font-serif-title text-lg font-bold text-gray-900">
              Logo officiel de la Maison
            </h2>
            <div className="flex flex-wrap items-center gap-5">
              <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-4 h-20 flex items-center justify-center min-w-[180px]">
                <Image
                  src={logoUrl}
                  alt="Logo actuel"
                  width={160}
                  height={52}
                  style={{ width: "auto", height: "48px" }}
                  className="object-contain"
                />
              </div>
              <label className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg cursor-pointer transition">
                <Upload className="w-4 h-4" />
                <span>{uploading ? "Téléversement..." : "Importer mon logo officiel"}</span>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,.svg"
                  onChange={handleUploadLogo}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="font-serif-title text-lg font-bold text-gray-900">
              Coordonnées affichées sur toute la boutique
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nom de l&apos;enseigne</label>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Numéro WhatsApp (format international sans +)
                </label>
                <input
                  type="text"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  E-mail contact &amp; notifications atelier
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Téléphone affiché</label>
                <input
                  type="text"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Ville / Atelier</label>
              <input
                type="text"
                required
                value={atelierCity}
                onChange={(e) => setAtelierCity(e.target.value)}
                className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Numéro RCCM (affiché sur Factures Proforma)
                </label>
                <input
                  type="text"
                  value={rccmNumber}
                  onChange={(e) => setRccmNumber(e.target.value)}
                  placeholder="Ex. RC/DLA/2026/B/..."
                  className="w-full text-sm font-mono px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Identifiant Fiscal / NIU (Factures Proforma)
                </label>
                <input
                  type="text"
                  value={niuNumber}
                  onChange={(e) => setNiuNumber(e.target.value)}
                  placeholder="Ex. M012600000000X"
                  className="w-full text-sm font-mono px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Mention livraison</label>
              <textarea
                rows={2}
                required
                value={deliveryNote}
                onChange={(e) => setDeliveryNote(e.target.value)}
                className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>

            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Enregistrement..." : "Enregistrer"}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: LIVRAISON & OPTIONS */}
      {tab === "livraison" && (
        <div className="space-y-6">
          <form onSubmit={saveSettings} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="font-serif-title text-lg font-bold text-gray-900">
              Tarifs options &amp; seuil de livraison offerte
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Livraison offerte dès (FCFA — 0 pour désactiver)
                </label>
                <input
                  type="number"
                  min={0}
                  value={freeShippingThresholdXaf}
                  onChange={(e) => setFreeShippingThresholdXaf(Number(e.target.value))}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Tarif livraison hors zone (FCFA)
                </label>
                <input
                  type="number"
                  min={0}
                  value={defaultDeliveryFeeXaf}
                  onChange={(e) => setDefaultDeliveryFeeXaf(Number(e.target.value))}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Supplément Écrin velours prestige (FCFA)
                </label>
                <input
                  type="number"
                  min={0}
                  value={velvetBoxFeeXaf}
                  onChange={(e) => setVelvetBoxFeeXaf(Number(e.target.value))}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Supplément Coffret cadeau avec carte (FCFA)
                </label>
                <input
                  type="number"
                  min={0}
                  value={giftBoxFeeXaf}
                  onChange={(e) => setGiftBoxFeeXaf(Number(e.target.value))}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Enregistrement..." : "Enregistrer les tarifs"}</span>
            </button>
          </form>

          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
            <h2 className="font-serif-title text-lg font-bold text-gray-900">
              Zones &amp; frais de livraison par ville ({zones.length})
            </h2>

            <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg">
              {zones.map((z) => (
                <div key={z.id} className="px-4 py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-gray-900">{z.city}</p>
                    <p className="text-gray-500">Délai estimé : {z.estimatedDelay}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-[#b58b38]">{formatXaf(z.feeXaf)}</span>
                    <button
                      type="button"
                      onClick={() => deleteZone(z.id)}
                      className="text-gray-400 hover:text-red-600 cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={addZone} className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
              <input
                type="text"
                required
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                placeholder="Ville (ex. Limbé)"
                className="text-xs px-3 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="number"
                required
                min={0}
                value={newFee}
                onChange={(e) => setNewFee(Number(e.target.value))}
                placeholder="Frais FCFA"
                className="text-xs px-3 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="text"
                required
                value={newDelay}
                onChange={(e) => setNewDelay(e.target.value)}
                placeholder="Délai (ex. 24h)"
                className="text-xs px-3 py-2 border border-gray-300 rounded-lg"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: SEO & TRACKING */}
      {tab === "seo" && (
        <form onSubmit={saveSettings} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="font-serif-title text-lg font-bold text-gray-900">
            Google Search Console, Analytics &amp; Meta Pixel
          </h2>
          <p className="text-xs text-gray-500">
            Ces identifiants sont injectés automatiquement dans toutes les pages publiques sans
            modification de code.
          </p>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Code de vérification Google Search Console (meta content)
            </label>
            <input
              type="text"
              value={gscVerification}
              onChange={(e) => setGscVerification(e.target.value)}
              placeholder="Ex. xYz123AbC..."
              className="w-full text-xs font-mono px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Google Analytics 4 (Measurement ID)
              </label>
              <input
                type="text"
                value={gaMeasurementId}
                onChange={(e) => setGaMeasurementId(e.target.value)}
                placeholder="Ex. G-XXXXXXXXXX"
                className="w-full text-xs font-mono px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Meta Pixel ID (Facebook / Instagram Ads)
              </label>
              <input
                type="text"
                value={metaPixelId}
                onChange={(e) => setMetaPixelId(e.target.value)}
                placeholder="Ex. 123456789012345"
                className="w-full text-xs font-mono px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Enregistrement..." : "Enregistrer le tracking"}</span>
          </button>
        </form>
      )}

      {/* TAB 4: SECURITE & EQUIPE */}
      {tab === "equipe" && (
        <div className="space-y-6">
          <form onSubmit={changePassword} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <h2 className="font-serif-title text-lg font-bold text-gray-900">
              Changer mon mot de passe
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Mot de passe actuel *
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nouveau mot de passe (8 car. min) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>
            <button
              type="submit"
              className="bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-2.5 rounded-lg cursor-pointer"
            >
              Mettre à jour le mot de passe
            </button>
          </form>

          {currentUserRole === "ADMIN" && (
            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
              <h2 className="font-serif-title text-lg font-bold text-gray-900">
                Équipe &amp; accès back-office ({team.length})
              </h2>

              <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg text-xs">
                {team.map((m) => (
                  <div key={m.id} className="px-4 py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-gray-900">{m.name}</p>
                      <p className="text-gray-500">{m.email}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#faf8f5] border border-gray-200">
                        {m.role}
                      </span>
                      {m.id !== currentUserId && (
                        <button
                          type="button"
                          onClick={() => deleteMember(m.id)}
                          className="text-gray-400 hover:text-red-600 cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={addMember} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Nom complet (ex. Responsable Atelier)"
                  className="text-xs px-3 py-2 border border-gray-300 rounded-lg"
                />
                <input
                  type="email"
                  required
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="atelier@dollarsbijoux.com"
                  className="text-xs px-3 py-2 border border-gray-300 rounded-lg"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  placeholder="Mot de passe initial (8+ car.)"
                  className="text-xs px-3 py-2 border border-gray-300 rounded-lg"
                />
                <div className="flex gap-2">
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value as StaffRoleType)}
                    className="flex-1 text-xs px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="COMMERCIAL">Commercial (Ventes, Devis &amp; CRM)</option>
                    <option value="ATELIER">Atelier (Gravure &amp; Production)</option>
                    <option value="LOGISTIQUE">Logistique (Expéditions &amp; Livreurs)</option>
                    <option value="STAFF">Staff Polyvalent</option>
                    <option value="ADMIN">Administrateur</option>
                  </select>
                  <button
                    type="submit"
                    className="bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
                  >
                    Créer
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Journal d'Audit & Traçabilité */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="font-serif-title text-lg font-bold text-gray-900">
                Journal d&apos;activité &amp; traçabilité ({auditLogs.length})
              </h2>
              <p className="text-xs text-gray-500">
                Historique horodaté des connexions, modifications de commandes, proformas et paramètres.
              </p>
            </div>

            {auditLogs.length === 0 ? (
              <p className="text-xs text-gray-500">Aucune action enregistrée pour le moment.</p>
            ) : (
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg max-h-72 overflow-y-auto text-xs">
                {auditLogs.map((log) => (
                  <div key={log.id} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-gray-900">{log.actorName}</span>{" "}
                      <span className="font-mono text-[10px] bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded">
                        {log.action}
                      </span>{" "}
                      {log.targetRef && (
                        <span className="font-mono font-semibold text-[#b58b38]">
                          {log.targetRef}
                        </span>
                      )}
                      {log.details && (
                        <p className="text-[11px] text-gray-500 mt-0.5">{log.details}</p>
                      )}
                    </div>
                    <span className="text-[11px] text-gray-400 font-mono">
                      {new Date(log.createdAt).toLocaleString("fr-FR")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, Upload, CheckCircle2, AlertCircle, Layers } from "lucide-react";
import { formatXaf } from "@/lib/utils";

export interface PublicCorporateSample {
  id: string;
  title: string;
  slug: string;
  categoryLabel: string;
  description: string;
  imageUrl: string;
  samplePriceXaf: number;
  minSeriesQty: number;
  productionDelayTxt: string;
  isDeductible: boolean;
}

export function CorporateSamplesShowcase({
  samples,
  heading = "Commandez & payez un échantillon déjà réalisé",
  subheading = "Testez la qualité de l'acier 316L et de nos gravures avant de lancer votre série. Le montant de l'échantillon est déduit de votre commande finale.",
  eyebrow = "NOS RÉALISATIONS & ÉCHANTILLONS PAYANTS",
}: {
  samples: PublicCorporateSample[];
  heading?: string;
  subheading?: string;
  eyebrow?: string;
}) {
  const router = useRouter();
  const [activeSample, setActiveSample] = useState<PublicCorporateSample | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("Douala");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [logoFileUrl, setLogoFileUrl] = useState("");
  const [logoName, setLogoName] = useState("");
  const [notes, setNotes] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (samples.length === 0) return null;

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        setLogoFileUrl(data.url);
        setLogoName(file.name);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleOrderSample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSample) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/corporate-samples/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sampleId: activeSample.id,
          companyName,
          contactName,
          email,
          phone,
          deliveryCity,
          deliveryAddress,
          logoFileUrl,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de la commande.");
        return;
      }
      router.push(`/payer/${encodeURIComponent(data.quote.reference)}`);
    } catch {
      setError("Erreur réseau.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-12 bg-white border-b border-gray-200" id="echantillons">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>{eyebrow}</span>
            </p>
            <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
              {heading}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-2xl">{subheading}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {samples.map((s) => (
            <article
              key={s.id}
              className="bg-[#faf8f5] border border-gray-200 rounded-2xl p-5 flex flex-col justify-between shadow-sm"
            >
              <div>
                <div className="relative bg-white border border-gray-200 rounded-xl aspect-[4/3] p-3 mb-4 flex items-center justify-center overflow-hidden">
                  <span className="absolute top-2.5 left-2.5 bg-[#141414] text-[#d7aa52] text-[9px] font-bold uppercase px-2 py-0.5 rounded">
                    {s.categoryLabel}
                  </span>
                  <Image
                    src={s.imageUrl}
                    alt={s.title}
                    width={400}
                    height={300}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="font-serif-title text-lg font-bold text-gray-900">{s.title}</h3>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{s.description}</p>
                <div className="mt-3 pt-3 border-t border-gray-200 flex flex-wrap justify-between gap-2 text-[11px] text-gray-600">
                  <span>Série dès {s.minSeriesQty} pcs</span>
                  <span>Délai série : {s.productionDelayTxt}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] uppercase font-semibold text-gray-500">
                      Échantillon payant
                    </p>
                    <p className="text-base font-bold text-[#b58b38]">
                      {formatXaf(s.samplePriceXaf)}
                    </p>
                  </div>
                  {s.isDeductible && (
                    <span className="text-[10px] bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold px-2 py-1 rounded">
                      100 % déduit sur série
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSample(s);
                      setError(null);
                    }}
                    className="bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-3 py-2.5 rounded-lg transition cursor-pointer text-center"
                  >
                    Commander &amp; Payer
                  </button>
                  <a
                    href="#devis"
                    className="border border-gray-300 hover:border-black bg-white text-gray-900 text-xs font-semibold px-3 py-2.5 rounded-lg transition text-center"
                  >
                    Demander un devis
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Paid Sample Checkout Modal */}
      {activeSample && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setActiveSample(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white border border-gray-200 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="px-5 py-4 bg-[#141414] text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d7aa52]">
                  COMMANDE ÉCHANTILLON • {formatXaf(activeSample.samplePriceXaf)}
                </p>
                <h3 className="font-serif-title text-lg font-bold">{activeSample.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveSample(null)}
                className="p-1.5 rounded-lg text-neutral-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOrderSample} className="p-5 space-y-3.5 text-xs">
              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-semibold text-gray-800">Entreprise / Institution *</span>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-gray-800">Nom du responsable *</span>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-semibold text-gray-800">Téléphone (SMS) *</span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-gray-800">E-mail pro *</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-semibold text-gray-800">Ville de remise *</span>
                  <input
                    type="text"
                    required
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-gray-800">Adresse du siège *</span>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </label>
              </div>

              <div>
                <span className="block font-semibold text-gray-800 mb-1">
                  Logo à tester sur l&apos;échantillon (optionnel)
                </span>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 bg-[#faf8f5] border border-gray-300 hover:border-black px-3 py-2 rounded-lg font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#b58b38]" />
                    <span>{uploading ? "Envoi..." : "Joindre un logo"}</span>
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.pdf"
                      onChange={handleUploadLogo}
                      className="hidden"
                    />
                  </label>
                  {logoName && (
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {logoName}
                    </span>
                  )}
                </div>
              </div>

              <label className="block">
                <span className="font-semibold text-gray-800">Précisions (optionnel)</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </label>

              <button
                type="submit"
                disabled={submitting || uploading}
                className="w-full min-h-[44px] bg-black hover:bg-neutral-800 text-white font-bold py-3 rounded-xl cursor-pointer transition"
              >
                {submitting
                  ? "Création du dossier..."
                  : `Continuer vers le paiement (${formatXaf(activeSample.samplePriceXaf)})`}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

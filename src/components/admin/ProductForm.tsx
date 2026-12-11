"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Upload, Trash2, Search, SlidersHorizontal, Clock, Video, Plus } from "lucide-react";
import { formatXaf, slugify } from "@/lib/utils";

interface OptionItem {
  id: string;
  name: string;
}

interface MeasurementGuideOption {
  id: string;
  title: string;
  durationSec: number;
}

export interface CustomFieldDraft {
  label: string;
  fieldType: "TEXT_SHORT" | "TEXT_LONG" | "SELECT" | "DATE" | "IMAGE";
  required: boolean;
  maxLength?: number | null;
  options: string[];
  extraFeeXaf: number;
  extraDays: number;
  helperText?: string;
}

export interface ProductFormInitial {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  badge: string;
  material: string;
  shortDesc: string;
  description: string;
  priceXaf: number;
  stockQty: number;
  stockLabel: string;
  isNew: boolean;
  isFeatured: boolean;
  isCustomizable: boolean;
  isPublished: boolean;
  fabricationType?: "PRET_A_EXPEDIER" | "GRAVURE_LASER" | "IMPRESSION" | "SUR_MESURE";
  productionMinDays?: number;
  productionMaxDays?: number;
  engravingExtraDays?: number;
  videoUrl?: string;
  videoThumbnailUrl?: string;
  videoDurationSec?: number;
  measurementGuideId?: string;
  metalColors: string[];
  availableSizes: string[];
  materialOptions: string[];
  customFields?: CustomFieldDraft[];
  categoryId: string;
  professionId: string;
  seoTitle: string;
  seoDescription: string;
  images: { url: string; alt: string }[];
}

interface ProductFormProps {
  categories: OptionItem[];
  professions: OptionItem[];
  measurementGuides?: MeasurementGuideOption[];
  initial?: ProductFormInitial;
}

const DEFAULT_COLORS = "Or Jaune 18K, Argent / Acier Poli, Or Rose, Bicolore Or & Argent (+2000), Noir Brossé";
const DEFAULT_SIZES = "Standard / Ajustable, Taille 54, Taille 56, Taille 58, Taille 60, Taille 62, Taille 64, Sur mesure";
const DEFAULT_MATERIALS = "Acier 316L Inaltérable, Acier 316L Placage Or 18K (+3500), Argent Massif 925 (+25000), Or 18K (Sur commande)";

function parseCsvList(input: string): string[] {
  return input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ProductForm({
  categories,
  professions,
  measurementGuides = [],
  initial,
}: ProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initial?.id);

  const [name, setName] = useState(initial?.name || "");
  const [slug, setSlug] = useState(initial?.slug || "");
  const [sku, setSku] = useState(initial?.sku || "");
  const [badge, setBadge] = useState(initial?.badge || "");
  const [material, setMaterial] = useState(initial?.material || "Acier 316L");
  const [shortDesc, setShortDesc] = useState(initial?.shortDesc || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [priceXaf, setPriceXaf] = useState(initial?.priceXaf || 15000);
  const [stockQty, setStockQty] = useState(initial?.stockQty ?? 10);
  const [stockLabel, setStockLabel] = useState(initial?.stockLabel || "En stock");
  const [isNew, setIsNew] = useState(initial?.isNew ?? true);
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [isCustomizable, setIsCustomizable] = useState(initial?.isCustomizable ?? true);
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [fabricationType, setFabricationType] = useState<
    "PRET_A_EXPEDIER" | "GRAVURE_LASER" | "IMPRESSION" | "SUR_MESURE"
  >(initial?.fabricationType || "PRET_A_EXPEDIER");
  const [productionMinDays, setProductionMinDays] = useState(initial?.productionMinDays ?? 0);
  const [productionMaxDays, setProductionMaxDays] = useState(initial?.productionMaxDays ?? 0);
  const [engravingExtraDays, setEngravingExtraDays] = useState(initial?.engravingExtraDays ?? 1);
  const [videoUrl, setVideoUrl] = useState(initial?.videoUrl || "");
  const [videoDurationSec, setVideoDurationSec] = useState(initial?.videoDurationSec ?? 45);
  const [measurementGuideId, setMeasurementGuideId] = useState(initial?.measurementGuideId || "");
  const [customFields, setCustomFields] = useState<CustomFieldDraft[]>(
    initial?.customFields || []
  );
  const [metalColorsCsv, setMetalColorsCsv] = useState(
    initial?.metalColors?.length ? initial.metalColors.join(", ") : DEFAULT_COLORS
  );
  const [availableSizesCsv, setAvailableSizesCsv] = useState(
    initial?.availableSizes?.length ? initial.availableSizes.join(", ") : DEFAULT_SIZES
  );
  const [materialOptionsCsv, setMaterialOptionsCsv] = useState(
    initial?.materialOptions?.length ? initial.materialOptions.join(", ") : DEFAULT_MATERIALS
  );
  const [categoryId, setCategoryId] = useState(initial?.categoryId || categories[0]?.id || "");
  const [professionId, setProfessionId] = useState(initial?.professionId || "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription || "");
  const [images, setImages] = useState<{ url: string; alt: string }[]>(
    initial?.images?.length ? initial.images : []
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEdit) setSlug(slugify(val));
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        setError(data.error || "Erreur d'upload.");
        return;
      }
      setImages((prev) => [...prev, { url: data.url, alt: name || "Bijou Dollars Bijoux" }]);
    } catch {
      setError("Erreur lors du téléversement.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const finalImages =
      images.length > 0
        ? images
        : [{ url: "/images/demo/product-default.svg", alt: name || "Bijou Dollars Bijoux" }];

    setSaving(true);
    try {
      const endpoint = isEdit ? `/api/admin/products/${initial!.id}` : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || slugify(name),
          sku,
          badge,
          material,
          shortDesc,
          description,
          priceXaf: Number(priceXaf),
          stockQty: Number(stockQty),
          stockLabel,
          isNew,
          isFeatured,
          isCustomizable,
          isPublished,
          fabricationType,
          productionMinDays: Number(productionMinDays) || 0,
          productionMaxDays: Number(productionMaxDays) || 0,
          engravingExtraDays: Number(engravingExtraDays) || 0,
          videoUrl: videoUrl.trim() || null,
          videoDurationSec: videoUrl.trim() ? Number(videoDurationSec) || 45 : null,
          measurementGuideId: measurementGuideId || null,
          customFields: customFields.filter((f) => f.label.trim().length >= 2),
          metalColors: parseCsvList(metalColorsCsv),
          availableSizes: parseCsvList(availableSizesCsv),
          materialOptions: parseCsvList(materialOptionsCsv),
          categoryId,
          professionId: professionId || null,
          seoTitle,
          seoDescription,
          images: finalImages,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur de sauvegarde.");
        return;
      }

      router.push("/admin/bijoux");
      router.refresh();
    } catch {
      setError("Erreur réseau.");
    } finally {
      setSaving(false);
    }
  };

  const previewTitle =
    seoTitle.trim() || `${name || "Nom du bijou"} — ${formatXaf(Number(priceXaf) || 0)} | Dollars Bijoux`;
  const previewDesc =
    seoDescription.trim() || shortDesc || "Description optimisée pour l'indexation sur Google.";
  const previewSlug = slug || slugify(name) || "nom-du-bijou";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl">
      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      {/* Main details */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <h2 className="font-serif-title text-lg font-bold text-gray-900">
          Informations générales
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Nom du bijou *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              URL (Slug SEO) *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="w-full text-xs font-mono px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Code SKU *</label>
            <input
              type="text"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="BA69 / DB-BAG-015"
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Badge vignette</label>
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="NOUVEAUTÉ, OR 18K, ACIER PUR..."
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Matière principale *</label>
            <input
              type="text"
              required
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Catégorie *</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Destination d&apos;achat (B2C vs Corps de métier)
            </label>
            <select
              value={professionId}
              onChange={(e) => setProfessionId(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
            >
              <option value="">Boutique B2C Particuliers (Bouton Commander direct)</option>
              {professions.map((p) => (
                <option key={p.id} value={p.id}>
                  Dédié Corps de Métier : {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Prix (FCFA) *</label>
            <input
              type="number"
              required
              min={100}
              value={priceXaf}
              onChange={(e) => setPriceXaf(Number(e.target.value))}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Quantité stock *</label>
            <input
              type="number"
              required
              min={0}
              value={stockQty}
              onChange={(e) => setStockQty(Number(e.target.value))}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Libellé stock *</label>
            <input
              type="text"
              required
              value={stockLabel}
              onChange={(e) => setStockLabel(e.target.value)}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Résumé court *
          </label>
          <input
            type="text"
            required
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Description éditoriale complète *
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-2 text-xs text-gray-800">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span className="font-medium">Publié &amp; Indexé Google</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} />
            <span>Afficher dans Nouveautés</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isCustomizable}
              onChange={(e) => setIsCustomizable(e.target.checked)}
            />
            <span>Activer le configurateur 3 étapes</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
            />
            <span>Mis en avant</span>
          </label>
        </div>
      </div>

      {/* Multistep Configurator Options */}
      {isCustomizable && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
            <h2 className="font-serif-title text-lg font-bold text-gray-900">
              Options du configurateur (Étape 1 – Essentiels)
            </h2>
          </div>
          <p className="text-xs text-gray-500">
            Séparez les choix par des virgules. Pour ajouter un supplément automatique de prix,
            écrivez <code className="bg-gray-100 px-1.5 py-0.5 rounded">Argent Massif 925 (+25000)</code>.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Colorations du métal
              </label>
              <input
                type="text"
                value={metalColorsCsv}
                onChange={(e) => setMetalColorsCsv(e.target.value)}
                className="w-full text-xs px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Tailles disponibles
              </label>
              <input
                type="text"
                value={availableSizesCsv}
                onChange={(e) => setAvailableSizesCsv(e.target.value)}
                className="w-full text-xs px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Matières au choix
              </label>
              <input
                type="text"
                value={materialOptionsCsv}
                onChange={(e) => setMaterialOptionsCsv(e.target.value)}
                className="w-full text-xs px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>
        </div>
      )}

      {/* Images */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-title text-lg font-bold text-gray-900">Photos du bijou</h2>
            <p className="text-xs text-gray-500">
              Téléversez vos photos studio (JPG, PNG, WebP) et renseignez le texte alternatif SEO.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-medium px-4 py-2 rounded-lg cursor-pointer transition">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? "Envoi..." : "Ajouter une photo"}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.svg"
              onChange={handleUploadImage}
              className="hidden"
            />
          </label>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {images.map((img, idx) => (
              <div key={`${img.url}-${idx}`} className="border border-gray-200 rounded-lg p-2 space-y-2">
                <div className="aspect-square bg-gray-50 rounded overflow-hidden">
                  <Image
                    src={img.url}
                    alt={img.alt}
                    width={180}
                    height={180}
                    className="w-full h-full object-cover"
                  />
                </div>
                <input
                  type="text"
                  value={img.alt}
                  onChange={(e) =>
                    setImages((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, alt: e.target.value } : item))
                    )
                  }
                  placeholder="Alt image SEO"
                  className="w-full text-[11px] px-2 py-1 border border-gray-200 rounded"
                />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  className="w-full inline-flex items-center justify-center gap-1 text-[11px] text-red-600 hover:bg-red-50 py-1 rounded cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Retirer</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Fabrication, Délais & Vidéos de Mesure */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
          <h2 className="font-serif-title text-lg font-bold text-gray-900">
            Fabrication, délais de livraison &amp; vidéos
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Type de fabrication *
            </label>
            <select
              value={fabricationType}
              onChange={(e) =>
                setFabricationType(
                  e.target.value as "PRET_A_EXPEDIER" | "GRAVURE_LASER" | "IMPRESSION" | "SUR_MESURE"
                )
              }
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
            >
              <option value="PRET_A_EXPEDIER">Prêt à expédier (stock immédiat)</option>
              <option value="GRAVURE_LASER">Gravure laser (1-2 j ouvrés par défaut)</option>
              <option value="IMPRESSION">Impression personnalisée (2-3 j ouvrés par défaut)</option>
              <option value="SUR_MESURE">Fabrication sur mesure (5-10 j ouvrés par défaut)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Délai fab. min (j)
            </label>
            <input
              type="number"
              min={0}
              max={90}
              value={productionMinDays}
              onChange={(e) => setProductionMinDays(Number(e.target.value))}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
            <p className="text-[10px] text-gray-400 mt-0.5">0 = valeur par défaut</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Délai fab. max (j)
            </label>
            <input
              type="number"
              min={0}
              max={90}
              value={productionMaxDays}
              onChange={(e) => setProductionMaxDays(Number(e.target.value))}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Jours ajoutés si gravure (+j)
            </label>
            <input
              type="number"
              min={0}
              max={15}
              value={engravingExtraDays}
              onChange={(e) => setEngravingExtraDays(Number(e.target.value))}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
              <Video className="w-3.5 h-3.5 text-[#b58b38]" />
              <span>Vidéo produit (YouTube / MP4)</span>
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Vidéo guide de mesure liée
            </label>
            <select
              value={measurementGuideId}
              onChange={(e) => setMeasurementGuideId(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:border-black"
            >
              <option value="">Aucune vidéo de mesure</option>
              {measurementGuides.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title} ({g.durationSec}s)
                </option>
              ))}
            </select>
            {videoUrl && (
              <input
                type="number"
                min={5}
                max={600}
                value={videoDurationSec}
                onChange={(e) => setVideoDurationSec(Number(e.target.value))}
                placeholder="Durée (sec)"
                className="mt-1.5 w-full text-[11px] px-2.5 py-1 border border-gray-200 rounded"
              />
            )}
          </div>
        </div>

        {/* Custom Fields Builder */}
        <div className="pt-4 border-t border-gray-100 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-gray-900">
                Champs de personnalisation spécifiques à ce produit ({customFields.length})
              </p>
              <p className="text-[11px] text-gray-500">
                Ajoutez des champs sur mesure (ex. Photo à imprimer, Date, Prénom gravé) avec supplément et délai dédié.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCustomFields((prev) => [
                    ...prev,
                    {
                      label: "Prénom à graver",
                      fieldType: "TEXT_SHORT",
                      required: false,
                      maxLength: 18,
                      options: [],
                      extraFeeXaf: 0,
                      extraDays: 1,
                      helperText: "Majuscules conseillées",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#faf8f5] border border-gray-300 hover:border-black px-2.5 py-1.5 rounded-lg cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Modèle Gravure
              </button>
              <button
                type="button"
                onClick={() =>
                  setCustomFields((prev) => [
                    ...prev,
                    {
                      label: "Photo à imprimer",
                      fieldType: "IMAGE",
                      required: true,
                      maxLength: null,
                      options: [],
                      extraFeeXaf: 2000,
                      extraDays: 2,
                      helperText: "Photo nette (JPG ou PNG)",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#faf8f5] border border-gray-300 hover:border-black px-2.5 py-1.5 rounded-lg cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Modèle Photo Impression
              </button>
              <button
                type="button"
                onClick={() =>
                  setCustomFields((prev) => [
                    ...prev,
                    {
                      label: "",
                      fieldType: "TEXT_SHORT",
                      required: false,
                      maxLength: 30,
                      options: [],
                      extraFeeXaf: 0,
                      extraDays: 0,
                      helperText: "",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-black text-white px-2.5 py-1.5 rounded-lg cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Champ libre
              </button>
            </div>
          </div>

          {customFields.map((cf, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-lg bg-[#faf8f5] border border-gray-200 items-center text-xs"
            >
              <input
                type="text"
                value={cf.label}
                onChange={(e) =>
                  setCustomFields((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                  )
                }
                placeholder="Libellé (ex. Date, Initiales...)"
                className="sm:col-span-3 bg-white px-2.5 py-1.5 border border-gray-300 rounded"
              />
              <select
                value={cf.fieldType}
                onChange={(e) =>
                  setCustomFields((prev) =>
                    prev.map((item, i) =>
                      i === idx
                        ? { ...item, fieldType: e.target.value as CustomFieldDraft["fieldType"] }
                        : item
                    )
                  )
                }
                className="sm:col-span-2 bg-white px-2 py-1.5 border border-gray-300 rounded"
              >
                <option value="TEXT_SHORT">Texte court</option>
                <option value="TEXT_LONG">Texte long</option>
                <option value="DATE">Date</option>
                <option value="IMAGE">Fichier image</option>
                <option value="SELECT">Liste choix</option>
              </select>
              <input
                type="number"
                min={0}
                step={500}
                value={cf.extraFeeXaf}
                onChange={(e) =>
                  setCustomFields((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, extraFeeXaf: Number(e.target.value) || 0 } : item
                    )
                  )
                }
                placeholder="+FCFA"
                title="Supplément FCFA"
                className="sm:col-span-2 bg-white px-2 py-1.5 border border-gray-300 rounded"
              />
              <input
                type="number"
                min={0}
                max={30}
                value={cf.extraDays}
                onChange={(e) =>
                  setCustomFields((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, extraDays: Number(e.target.value) || 0 } : item
                    )
                  )
                }
                placeholder="+j"
                title="Jours de délai ajoutés"
                className="sm:col-span-1 bg-white px-2 py-1.5 border border-gray-300 rounded"
              />
              <input
                type="text"
                value={cf.helperText || ""}
                onChange={(e) =>
                  setCustomFields((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, helperText: e.target.value } : item
                    )
                  )
                }
                placeholder="Aide client"
                className="sm:col-span-2 bg-white px-2 py-1.5 border border-gray-300 rounded"
              />
              <label className="sm:col-span-1 inline-flex items-center gap-1 text-[11px]">
                <input
                  type="checkbox"
                  checked={cf.required}
                  onChange={(e) =>
                    setCustomFields((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, required: e.target.checked } : item
                      )
                    )
                  }
                />
                Req.
              </label>
              <button
                type="button"
                onClick={() => setCustomFields((prev) => prev.filter((_, i) => i !== idx))}
                className="sm:col-span-1 justify-self-end text-gray-400 hover:text-red-600 cursor-pointer"
                title="Supprimer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* SEO & Live Google Preview */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
          <h2 className="font-serif-title text-lg font-bold text-gray-900">
            Référencement Google (SEO)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Titre SEO personnalisé (optionnel)
            </label>
            <input
              type="text"
              maxLength={120}
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder="Laissez vide pour génération automatique avec prix FCFA"
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Méta-description Google (optionnel)
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              placeholder="Résumé affiché sous le lien dans Google"
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="bg-[#faf8f5] border border-gray-200 rounded-lg p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">
            Aperçu résultat Google (Rich Snippet Product)
          </p>
          <p className="text-xs text-gray-600 truncate">
            https://dollarsbijoux.com/bijoux/{previewSlug}
          </p>
          <p className="text-base text-[#1a0dab] font-medium leading-snug mt-0.5 line-clamp-1">
            {previewTitle}
          </p>
          <p className="text-xs text-emerald-700 font-medium mt-0.5">
            {formatXaf(Number(priceXaf) || 0)} • {Number(stockQty) > 0 ? "En stock" : "Rupture"}
          </p>
          <p className="text-xs text-gray-600 mt-1 line-clamp-2">{previewDesc}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving || uploading}
          className="bg-black hover:bg-neutral-800 text-white text-sm font-medium px-6 py-3 rounded-lg transition disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Enregistrement..." : isEdit ? "Enregistrer les modifications" : "Publier et indexer le bijou"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/bijoux")}
          className="border border-gray-300 hover:border-black text-gray-800 text-sm font-medium px-5 py-3 rounded-lg transition cursor-pointer"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus, Upload, X } from "lucide-react";
import { formatXaf, slugify } from "@/lib/utils";
import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

export interface CorporateSampleAdminRow {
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
  isPublished: boolean;
  sortOrder: number;
}

export function CorporateSamplesManagerClient({
  samples,
  categoryNames,
}: {
  samples: CorporateSampleAdminRow[];
  categoryNames: string[];
}) {
  const router = useRouter();
  const defaultCategory = categoryNames[0] || "Pin's & insignes";

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryLabel, setCategoryLabel] = useState(defaultCategory);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/demo/corp-pins.svg");
  const [samplePriceXaf, setSamplePriceXaf] = useState(15000);
  const [minSeriesQty, setMinSeriesQty] = useState(30);
  const [productionDelayTxt, setProductionDelayTxt] = useState("7 à 12 jours");
  const [isDeductible, setIsDeductible] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState(samples.length + 1);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategoryLabel(defaultCategory);
    setDescription("");
    setImageUrl("/images/demo/corp-pins.svg");
    setSamplePriceXaf(15000);
    setMinSeriesQty(30);
    setProductionDelayTxt("7 à 12 jours");
    setIsDeductible(true);
    setIsPublished(true);
    setSortOrder(samples.length + 1);
    setError(null);
  };

  const startEdit = (s: CorporateSampleAdminRow) => {
    setEditingId(s.id);
    setTitle(s.title);
    setSlug(s.slug);
    setCategoryLabel(s.categoryLabel);
    setDescription(s.description);
    setImageUrl(s.imageUrl);
    setSamplePriceXaf(s.samplePriceXaf);
    setMinSeriesQty(s.minSeriesQty);
    setProductionDelayTxt(s.productionDelayTxt);
    setIsDeductible(s.isDeductible);
    setIsPublished(s.isPublished);
    setSortOrder(s.sortOrder);
    setError(null);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) setImageUrl(data.url);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/admin/corporate-samples/${editingId}`
        : "/api/admin/corporate-samples";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slug || slugify(title),
          categoryLabel,
          description,
          imageUrl,
          samplePriceXaf: Number(samplePriceXaf),
          minSeriesQty: Number(minSeriesQty),
          productionDelayTxt,
          isDeductible,
          isPublished,
          sortOrder: Number(sortOrder),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur d'enregistrement.");
        return;
      }
      resetForm();
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row: CorporateSampleAdminRow) => {
    if (!confirm(`Supprimer la réalisation / échantillon « ${row.title} » ?`)) return;
    await fetch(`/api/admin/corporate-samples/${row.id}`, { method: "DELETE" });
    if (editingId === row.id) resetForm();
    router.refresh();
  };

  const bulk = useBulkSelect(
    "corporateSamples",
    samples.map((s) => s.id),
    "réalisation"
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
      {/* Samples list */}
      <div className="xl:col-span-2 space-y-3">
        <BulkDeleteBar
          totalCount={samples.length}
          selectedCount={bulk.selectedIds.length}
          allSelected={bulk.allSelected}
          busy={bulk.busy}
          onToggleAll={bulk.toggleAll}
          onClear={bulk.clear}
          onDelete={bulk.deleteSelected}
          feedback={bulk.feedback}
          itemLabel="réalisation"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {samples.map((s) => (
          <div
            key={s.id}
            className={`bg-white border rounded-xl p-4 flex flex-col justify-between gap-3 ${
              editingId === s.id || bulk.isSelected(s.id)
                ? "border-black ring-1 ring-black bg-[#fcf6e8]/30"
                : "border-gray-200"
            }`}
          >
            <div className="flex gap-3.5">
              <input
                type="checkbox"
                checked={bulk.isSelected(s.id)}
                onChange={() => bulk.toggleOne(s.id)}
                aria-label={`Sélectionner ${s.title}`}
                className="w-4 h-4 mt-1 rounded border-gray-300 accent-black cursor-pointer shrink-0"
              />
              <div className="w-16 h-16 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
                <Image
                  src={s.imageUrl}
                  alt={s.title}
                  width={64}
                  height={64}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#faf8f5] border border-[#e8d6ad] text-[#9b7424]">
                    {s.categoryLabel}
                  </span>
                  {!s.isPublished && (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                      Masqué
                    </span>
                  )}
                </div>
                <p className="text-sm font-bold text-gray-900 mt-1 truncate">{s.title}</p>
                <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{s.description}</p>
                <p className="text-xs font-bold text-[#b58b38] mt-1.5">
                  Échantillon : {formatXaf(s.samplePriceXaf)} · Série dès {s.minSeriesQty} pcs
                </p>
              </div>
            </div>

            <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs">
              <span className="text-[11px] text-gray-500">
                {s.isDeductible ? "100 % déduit sur série" : "Non déduit"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(s)}
                  className="inline-flex items-center gap-1 text-gray-700 hover:text-black font-medium cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(s)}
                  className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 font-medium cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        ))}
        </div>
      </div>

      {/* Add / Edit form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-xl p-5 space-y-3.5 sticky top-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-gray-900">
            {editingId ? "Modifier la réalisation" : "Ajouter un exemple / échantillon payant"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="p-1 text-gray-400 hover:text-black cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {error && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
            {error}
          </p>
        )}

        <label className="block text-xs">
          <span className="font-semibold text-gray-800">Gamme associée *</span>
          <select
            value={categoryLabel}
            onChange={(e) => setCategoryLabel(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
          >
            {categoryNames.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-gray-800">Titre de la réalisation *</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!editingId) setSlug(slugify(e.target.value));
            }}
            placeholder="Ex. Pin's doré gravé pour institution"
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </label>

        <label className="block text-xs">
          <span className="font-semibold text-gray-800">Description *</span>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Matière, finition, type de gravure, écrin..."
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </label>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <label className="block">
            <span className="font-semibold text-gray-800">Prix échantillon (FCFA) *</span>
            <input
              type="number"
              min={0}
              required
              value={samplePriceXaf}
              onChange={(e) => setSamplePriceXaf(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </label>
          <label className="block">
            <span className="font-semibold text-gray-800">Série min. (pcs) *</span>
            <input
              type="number"
              min={1}
              required
              value={minSeriesQty}
              onChange={(e) => setMinSeriesQty(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </label>
        </div>

        <label className="block text-xs">
          <span className="font-semibold text-gray-800">Délai indicatif de série</span>
          <input
            type="text"
            value={productionDelayTxt}
            onChange={(e) => setProductionDelayTxt(e.target.value)}
            placeholder="Ex. 7 à 12 jours"
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </label>

        <div className="space-y-1.5 text-xs">
          <span className="font-semibold text-gray-800 block">Photo de la réalisation</span>
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
              <Image
                src={imageUrl}
                alt="Aperçu"
                width={56}
                height={56}
                className="w-full h-full object-contain"
              />
            </div>
            <label className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black bg-[#faf8f5] px-3 py-2 rounded-lg font-semibold text-gray-900 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#b58b38]" />
              <span>{uploading ? "Envoi..." : "Importer une photo"}</span>
              <input
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs pt-1">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isDeductible}
              onChange={(e) => setIsDeductible(e.target.checked)}
            />
            <span className="text-gray-700 font-medium">Déduit sur commande série</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span className="text-gray-700 font-medium">Publié</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full inline-flex items-center justify-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold py-2.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? "Enregistrement..." : editingId ? "Mettre à jour" : "Ajouter la réalisation"}</span>
        </button>
      </form>
    </div>
  );
}

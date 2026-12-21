"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus, Upload, X } from "lucide-react";
import { slugify } from "@/lib/utils";
import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

export interface ProfessionRow {
  id: string;
  name: string;
  slug: string;
  badgeLabel: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  productCount: number;
}

export function ProfessionsManagerClient({ professions }: { professions: ProfessionRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [badgeLabel, setBadgeLabel] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/demo/prof-sante.svg");
  const [sortOrder, setSortOrder] = useState(professions.length + 1);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setBadgeLabel("");
    setDescription("");
    setImageUrl("/images/demo/prof-sante.svg");
    setSortOrder(professions.length + 1);
    setSeoTitle("");
    setSeoDescription("");
    setError(null);
  };

  const startEdit = (p: ProfessionRow) => {
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setBadgeLabel(p.badgeLabel);
    setDescription(p.description);
    setImageUrl(p.imageUrl);
    setSortOrder(p.sortOrder);
    setSeoTitle(p.seoTitle || "");
    setSeoDescription(p.seoDescription || "");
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
      const endpoint = editingId ? `/api/admin/professions/${editingId}` : "/api/admin/professions";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || slugify(name),
          badgeLabel,
          description,
          imageUrl,
          sortOrder: Number(sortOrder),
          seoTitle,
          seoDescription,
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

  const handleDelete = async (row: ProfessionRow) => {
    if (!confirm(`Supprimer le corps de métier « ${row.name} » ?`)) return;
    await fetch(`/api/admin/professions/${row.id}`, { method: "DELETE" });
    if (editingId === row.id) resetForm();
    router.refresh();
  };

  const bulk = useBulkSelect(
    "professions",
    professions.map((p) => p.id),
    "corps de métier"
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
      <div className="xl:col-span-2 space-y-3">
        <BulkDeleteBar
          totalCount={professions.length}
          selectedCount={bulk.selectedIds.length}
          allSelected={bulk.allSelected}
          busy={bulk.busy}
          onToggleAll={bulk.toggleAll}
          onClear={bulk.clear}
          onDelete={bulk.deleteSelected}
          feedback={bulk.feedback}
          itemLabel="métier"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {professions.map((p) => (
          <div
            key={p.id}
            className={`bg-white border rounded-xl p-4 flex flex-col justify-between gap-4 ${
              editingId === p.id || bulk.isSelected(p.id)
                ? "border-black ring-1 ring-black bg-[#fcf6e8]/30"
                : "border-gray-200"
            }`}
          >
            <div className="flex gap-3.5">
              <input
                type="checkbox"
                checked={bulk.isSelected(p.id)}
                onChange={() => bulk.toggleOne(p.id)}
                aria-label={`Sélectionner ${p.name}`}
                className="w-4 h-4 mt-1 rounded border-gray-300 accent-black cursor-pointer shrink-0"
              />
              <div className="w-16 h-16 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
                <Image
                  src={p.imageUrl}
                  alt={p.name}
                  width={64}
                  height={64}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase text-[#b58b38]">
                  {p.badgeLabel}
                </span>
                <h3 className="font-serif-title text-base font-bold text-gray-900">{p.name}</h3>
                <p className="text-[11px] font-mono text-gray-400 truncate">/metiers/{p.slug}</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">{p.description}</p>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
              <span className="text-gray-500 font-medium">{p.productCount} bijou(x) lié(s)</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-black hover:text-black cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif-title text-lg font-bold text-gray-900">
            {editingId ? "Modifier le métier" : "Nouveau corps de métier"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-gray-400 hover:text-black cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {error && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
            <Image src={imageUrl} alt="Aperçu" width={56} height={56} className="w-full h-full object-cover" />
          </div>
          <label className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black px-3 py-2 rounded-lg text-xs font-medium cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#b58b38]" />
            <span>{uploading ? "Envoi..." : "Photo collection"}</span>
            <input type="file" accept=".jpg,.jpeg,.png,.webp,.svg" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Nom de la collection *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editingId) setSlug(slugify(e.target.value));
            }}
            placeholder="Ex. Aviation & Marine"
            className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Badge étiquette *</label>
            <input
              type="text"
              required
              value={badgeLabel}
              onChange={(e) => setBadgeLabel(e.target.value)}
              placeholder="ORDRE MÉDICAL"
              className="w-full text-xs uppercase px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Slug SEO *</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="w-full text-xs font-mono px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Description *</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Titre SEO Google</label>
          <input
            type="text"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Méta-description</label>
          <textarea
            rows={2}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold py-2.5 rounded-lg transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? "Enregistrement..." : editingId ? "Mettre à jour" : "Créer la collection"}</span>
        </button>
      </form>
    </div>
  );
}

"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Trash2, Plus, Pencil, Upload, X } from "lucide-react";
import { slugify } from "@/lib/utils";
import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

export interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  productCount: number;
}

export function CategoriesManagerClient({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/demo/cat-bagues.svg");
  const [sortOrder, setSortOrder] = useState(categories.length + 1);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setImageUrl("/images/demo/cat-bagues.svg");
    setSortOrder(categories.length + 1);
    setSeoTitle("");
    setSeoDescription("");
    setError(null);
  };

  const startEdit = (cat: CategoryRow) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || "");
    setImageUrl(cat.imageUrl);
    setSortOrder(cat.sortOrder);
    setSeoTitle(cat.seoTitle || "");
    setSeoDescription(cat.seoDescription || "");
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
      const endpoint = editingId ? `/api/admin/categories/${editingId}` : "/api/admin/categories";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || slugify(name),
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

  const handleDelete = async (row: CategoryRow) => {
    if (!confirm(`Supprimer la catégorie « ${row.name} » ?`)) return;
    const res = await fetch(`/api/admin/categories/${row.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Erreur de suppression.");
      return;
    }
    if (editingId === row.id) resetForm();
    router.refresh();
  };

  const bulk = useBulkSelect(
    "categories",
    categories.map((c) => c.id),
    "catégorie"
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
      <div className="xl:col-span-2 space-y-3">
        <BulkDeleteBar
          totalCount={categories.length}
          selectedCount={bulk.selectedIds.length}
          allSelected={bulk.allSelected}
          busy={bulk.busy}
          onToggleAll={bulk.toggleAll}
          onClear={bulk.clear}
          onDelete={bulk.deleteSelected}
          feedback={bulk.feedback}
          itemLabel="catégorie"
        />
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-gray-200 bg-[#faf8f5] text-gray-600 uppercase tracking-wider text-[10px]">
              <th className="py-3.5 pl-4 pr-2 w-10">
                <input
                  type="checkbox"
                  checked={categories.length > 0 && bulk.allSelected}
                  onChange={bulk.toggleAll}
                  aria-label="Tout sélectionner"
                  className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer"
                />
              </th>
              <th className="py-3.5 px-4">Ordre</th>
              <th className="py-3.5 px-4">Catégorie</th>
              <th className="py-3.5 px-4">URL SEO</th>
              <th className="py-3.5 px-4">Bijoux</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.map((cat) => (
              <tr
                key={cat.id}
                className={`hover:bg-[#faf8f5]/70 transition ${
                  editingId === cat.id || bulk.isSelected(cat.id) ? "bg-[#fcf6e8]/60" : ""
                }`}
              >
                <td className="py-3 pl-4 pr-2">
                  <input
                    type="checkbox"
                    checked={bulk.isSelected(cat.id)}
                    onChange={() => bulk.toggleOne(cat.id)}
                    aria-label={`Sélectionner ${cat.name}`}
                    className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer"
                  />
                </td>
                <td className="py-3 px-4 text-gray-500 font-semibold">{cat.sortOrder}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        width={40}
                        height={40}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="font-semibold text-gray-900">{cat.name}</span>
                  </div>
                </td>
                <td className="py-3 px-4 font-mono text-[11px] text-gray-500">
                  /categories/{cat.slug}
                </td>
                <td className="py-3 px-4 font-semibold">{cat.productCount}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-black hover:text-black cursor-pointer"
                      title="Modifier"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={cat.productCount > 0}
                      onClick={() => handleDelete(cat)}
                      title={
                        cat.productCount > 0
                          ? "Déplacez les bijoux avant de supprimer"
                          : "Supprimer"
                      }
                      className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif-title text-lg font-bold text-gray-900">
            {editingId ? "Modifier la catégorie" : "Nouvelle catégorie"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-gray-400 hover:text-black cursor-pointer"
              title="Annuler"
            >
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
            <Image
              src={imageUrl}
              alt="Aperçu"
              width={56}
              height={56}
              className="w-full h-full object-contain"
            />
          </div>
          <label className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition">
            <Upload className="w-3.5 h-3.5 text-[#b58b38]" />
            <span>{uploading ? "Envoi..." : "Changer miniature"}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.svg"
              onChange={handleUpload}
              className="hidden"
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Nom *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!editingId) setSlug(slugify(e.target.value));
            }}
            className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">Slug SEO *</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              className="w-full text-xs font-mono px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Ordre</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Description</label>
          <textarea
            rows={2}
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
            placeholder="Optionnel"
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Méta-description</label>
          <textarea
            rows={2}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            placeholder="Optionnel"
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold py-2.5 rounded-lg transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>
            {saving ? "Enregistrement..." : editingId ? "Mettre à jour" : "Créer la catégorie"}
          </span>
        </button>
      </form>
    </div>
  );
}

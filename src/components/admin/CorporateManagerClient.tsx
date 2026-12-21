"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus, Upload, X } from "lucide-react";
import { slugify } from "@/lib/utils";
import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

export interface CorporateRangeRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  minQty: number;
  imageUrl: string;
  sortOrder: number;
}

export function CorporateManagerClient({ items }: { items: CorporateRangeRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [minQty, setMinQty] = useState(20);
  const [imageUrl, setImageUrl] = useState("/images/demo/corp-pins.svg");
  const [sortOrder, setSortOrder] = useState(items.length + 1);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setMinQty(20);
    setImageUrl("/images/demo/corp-pins.svg");
    setSortOrder(items.length + 1);
    setError(null);
  };

  const startEdit = (item: CorporateRangeRow) => {
    setEditingId(item.id);
    setName(item.name);
    setSlug(item.slug);
    setDescription(item.description);
    setMinQty(item.minQty);
    setImageUrl(item.imageUrl);
    setSortOrder(item.sortOrder);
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
      const endpoint = editingId ? `/api/admin/corporate/${editingId}` : "/api/admin/corporate";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || slugify(name),
          description,
          minQty: Number(minQty),
          imageUrl,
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

  const handleDelete = async (row: CorporateRangeRow) => {
    if (!confirm(`Supprimer la gamme corporate « ${row.name} » ?`)) return;
    await fetch(`/api/admin/corporate/${row.id}`, { method: "DELETE" });
    if (editingId === row.id) resetForm();
    router.refresh();
  };

  const bulk = useBulkSelect(
    "corporateCategories",
    items.map((i) => i.id),
    "gamme"
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
      <div className="xl:col-span-2 space-y-3">
        <BulkDeleteBar
          totalCount={items.length}
          selectedCount={bulk.selectedIds.length}
          allSelected={bulk.allSelected}
          busy={bulk.busy}
          onToggleAll={bulk.toggleAll}
          onClear={bulk.clear}
          onDelete={bulk.deleteSelected}
          feedback={bulk.feedback}
          itemLabel="gamme"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((item) => (
          <div
            key={item.id}
            className={`bg-white border rounded-xl p-4 flex flex-col justify-between gap-3 ${
              editingId === item.id || bulk.isSelected(item.id)
                ? "border-black ring-1 ring-black bg-[#fcf6e8]/30"
                : "border-gray-200"
            }`}
          >
            <div className="flex gap-3.5">
              <input
                type="checkbox"
                checked={bulk.isSelected(item.id)}
                onChange={() => bulk.toggleOne(item.id)}
                aria-label={`Sélectionner ${item.name}`}
                className="w-4 h-4 mt-1 rounded border-gray-300 accent-black cursor-pointer shrink-0"
              />
              <div className="w-16 h-16 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  width={64}
                  height={64}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-serif-title text-base font-bold text-gray-900">{item.name}</h3>
                <p className="text-xs font-semibold text-[#b58b38] mt-0.5">
                  Série conseillée : dès {item.minQty} pcs
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">{item.description}</p>
            <div className="flex justify-end gap-1.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:border-black hover:text-black cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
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
            {editingId ? "Modifier la gamme" : "Nouvelle gamme B2B"}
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
            <Image src={imageUrl} alt="Aperçu" width={56} height={56} className="w-full h-full object-contain" />
          </div>
          <label className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black px-3 py-2 rounded-lg text-xs font-medium cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#b58b38]" />
            <span>{uploading ? "Envoi..." : "Changer visuel"}</span>
            <input type="file" accept=".jpg,.jpeg,.png,.webp,.svg" onChange={handleUpload} className="hidden" />
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Nom de la gamme *</label>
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

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Qté min. série *</label>
            <input
              type="number"
              required
              min={1}
              value={minQty}
              onChange={(e) => setMinQty(Number(e.target.value))}
              className="w-full text-sm px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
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
          <label className="block text-xs font-semibold text-gray-700 mb-1">Description *</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-xs px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="w-full inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold py-2.5 rounded-lg transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{saving ? "Enregistrement..." : editingId ? "Mettre à jour" : "Ajouter la gamme"}</span>
        </button>
      </form>
    </div>
  );
}

"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, ExternalLink, Search, CheckCircle2, AlertCircle } from "lucide-react";
import { formatXaf } from "@/lib/utils";

export interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  sku: string;
  priceXaf: number;
  stockQty: number;
  isPublished: boolean;
  isCustomizable: boolean;
  categoryName: string;
  professionName: string | null;
  imageUrl: string;
  hasSeoMeta: boolean;
}

export function ProductsTableClient({ products }: { products: AdminProductRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.categoryName))).sort(),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === "PUBLISHED" && !p.isPublished) return false;
      if (statusFilter === "DRAFT" && p.isPublished) return false;
      if (categoryFilter && p.categoryName !== categoryFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q) &&
        !p.slug.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const togglePublish = async (row: AdminProductRow) => {
    setBusyId(row.id);
    try {
      await fetch(`/api/admin/products/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !row.isPublished }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (row: AdminProductRow) => {
    if (!confirm(`Supprimer définitivement « ${row.name} » ?`)) return;
    setBusyId(row.id);
    try {
      const res = await fetch(`/api/admin/products/${row.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Impossible de supprimer ce bijou.");
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, SKU ou slug..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="text-xs px-3 py-2 border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-black"
        >
          <option value="">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
          {[
            { key: "ALL" as const, label: "Tous" },
            { key: "PUBLISHED" as const, label: "Indexés" },
            { key: "DRAFT" as const, label: "Brouillons" },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setStatusFilter(opt.key)}
              className={`px-3 py-2 font-medium cursor-pointer transition ${
                statusFilter === opt.key
                  ? "bg-black text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-gray-200 bg-[#faf8f5] text-gray-600 uppercase tracking-wider text-[10px]">
              <th className="py-3.5 px-4">Bijou</th>
              <th className="py-3.5 px-4">Catégorie / Métier</th>
              <th className="py-3.5 px-4">Prix</th>
              <th className="py-3.5 px-4">Stock</th>
              <th className="py-3.5 px-4">Indexation Google</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-500">
                  Aucun bijou ne correspond à ces filtres.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id} className="hover:bg-[#faf8f5]/60 transition">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-200 overflow-hidden shrink-0">
                        <Image
                          src={row.imageUrl}
                          alt={row.name}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 truncate max-w-[240px]">
                          {row.name}
                        </p>
                        <p className="text-[11px] text-gray-500 font-mono">
                          {row.sku} • /bijoux/{row.slug}
                        </p>
                        {row.isCustomizable && (
                          <span className="inline-block mt-0.5 text-[10px] font-medium text-[#b58b38]">
                            Configurateur 3 étapes actif
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="text-gray-800 font-medium">{row.categoryName}</p>
                    {row.professionName && (
                      <p className="text-[11px] text-[#b58b38]">{row.professionName}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#b58b38] whitespace-nowrap">
                    {formatXaf(row.priceXaf)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded font-semibold ${
                        row.stockQty === 0
                          ? "bg-red-50 text-red-700"
                          : row.stockQty <= 5
                          ? "bg-amber-50 text-amber-700"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {row.stockQty} pcs
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col items-start gap-1">
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => togglePublish(row)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition ${
                          row.isPublished
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-gray-100 text-gray-600 border border-gray-200"
                        }`}
                      >
                        {row.isPublished ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <AlertCircle className="w-3 h-3" />
                        )}
                        {row.isPublished ? "Indexé Google" : "Brouillon"}
                      </button>
                      <span className="text-[10px] text-gray-400">
                        {row.hasSeoMeta ? "Meta SEO complètes" : "Meta auto générées"}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/bijoux/${row.slug}`}
                        target="_blank"
                        title="Voir la fiche publique"
                        className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:border-black hover:text-black transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/admin/bijoux/${row.id}`}
                        title="Modifier"
                        className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:border-black hover:text-black transition"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => handleDelete(row)}
                        title="Supprimer"
                        className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

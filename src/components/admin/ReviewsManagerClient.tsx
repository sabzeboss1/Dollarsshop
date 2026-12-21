"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, Check, EyeOff, Trash2 } from "lucide-react";
import { BulkDeleteBar } from "./BulkDeleteBar";
import { useBulkSelect } from "./useBulkSelect";

export interface AdminReviewRow {
  id: string;
  authorName: string;
  authorCity: string | null;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
  productName: string;
  productSlug: string;
}

export function ReviewsManagerClient({ reviews }: { reviews: AdminReviewRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "PENDING" | "APPROVED">("ALL");

  const filtered = reviews.filter((r) => {
    if (filter === "PENDING") return !r.isApproved;
    if (filter === "APPROVED") return r.isApproved;
    return true;
  });

  const toggleApprove = async (row: AdminReviewRow) => {
    setBusyId(row.id);
    try {
      await fetch(`/api/admin/reviews/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isApproved: !row.isApproved }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (row: AdminReviewRow) => {
    if (!confirm("Supprimer cet avis définitivement ?")) return;
    setBusyId(row.id);
    try {
      await fetch(`/api/admin/reviews/${row.id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const bulk = useBulkSelect(
    "reviews",
    filtered.map((r) => r.id),
    "avis"
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ALL" as const, label: `Tous (${reviews.length})` },
          {
            key: "PENDING" as const,
            label: `En attente (${reviews.filter((r) => !r.isApproved).length})`,
          },
          {
            key: "APPROVED" as const,
            label: `Publiés sur Google (${reviews.filter((r) => r.isApproved).length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`text-xs font-medium px-3.5 py-2 rounded-lg border cursor-pointer transition ${
              filter === tab.key
                ? "bg-black text-white border-black"
                : "bg-white text-gray-700 border-gray-200 hover:border-black"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <BulkDeleteBar
        totalCount={filtered.length}
        selectedCount={bulk.selectedIds.length}
        allSelected={bulk.allSelected}
        busy={bulk.busy}
        onToggleAll={bulk.toggleAll}
        onClear={bulk.clear}
        onDelete={bulk.deleteSelected}
        feedback={bulk.feedback}
        itemLabel="avis"
      />

      {filtered.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
          Aucun avis dans cette vue.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((rev) => (
            <div
              key={rev.id}
              className={`bg-white border rounded-xl p-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 ${
                bulk.isSelected(rev.id) ? "border-black bg-[#fcf6e8]/40" : "border-gray-200"
              }`}
            >
              <div className="flex items-start gap-3 flex-1">
                <input
                  type="checkbox"
                  checked={bulk.isSelected(rev.id)}
                  onChange={() => bulk.toggleOne(rev.id)}
                  aria-label={`Sélectionner l'avis de ${rev.authorName}`}
                  className="w-4 h-4 mt-1 rounded border-gray-300 accent-black cursor-pointer shrink-0"
                />
                <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-0.5 text-[#c59a3f]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="w-3.5 h-3.5"
                        fill={s <= rev.rating ? "#c59a3f" : "none"}
                        strokeWidth={1.75}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-gray-900">{rev.authorName}</span>
                  {rev.authorCity && (
                    <span className="text-[11px] text-gray-500">({rev.authorCity})</span>
                  )}
                  <span className="text-[11px] text-gray-400">
                    • {new Date(rev.createdAt).toLocaleDateString("fr-FR")}
                  </span>
                </div>

                <Link
                  href={`/bijoux/${rev.productSlug}`}
                  target="_blank"
                  className="inline-block text-xs font-semibold text-[#b58b38] hover:underline"
                >
                  Bijou : {rev.productName}
                </Link>

                <p className="text-xs text-gray-700 leading-relaxed">{rev.comment}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={busyId === rev.id}
                  onClick={() => toggleApprove(rev)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg border cursor-pointer transition ${
                    rev.isApproved
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-gray-100 hover:text-gray-700"
                      : "bg-black text-white border-black hover:bg-neutral-800"
                  }`}
                >
                  {rev.isApproved ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Masquer</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Approuver</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={busyId === rev.id}
                  onClick={() => handleDelete(rev)}
                  className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600 cursor-pointer"
                  title="Supprimer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";

export type BulkEntity =
  | "categories"
  | "professions"
  | "corporateCategories"
  | "corporateSamples"
  | "reviews"
  | "orders"
  | "quotes"
  | "professionOrders"
  | "smsMessages"
  | "payments"
  | "contactMessages";

export function useBulkSelect(entity: BulkEntity, visibleIds: string[], itemLabel = "élément") {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const allSelected = useMemo(
    () => visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id)),
    [visibleIds, selectedIds]
  );

  const toggleAll = () => {
    setFeedback(null);
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleOne = (id: string) => {
    setFeedback(null);
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const clear = () => {
    setSelectedIds([]);
    setFeedback(null);
  };

  const deleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (
      !confirm(
        `Supprimer définitivement ${selectedIds.length} ${itemLabel}${
          selectedIds.length > 1 ? "s" : ""
        } sélectionné${selectedIds.length > 1 ? "s" : ""} ?`
      )
    ) {
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, ids: selectedIds }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Erreur lors de la suppression en masse.");
        return;
      }
      setSelectedIds([]);
      setFeedback(data.message || "Suppression effectuée.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return {
    selectedIds,
    allSelected,
    busy,
    feedback,
    toggleAll,
    toggleOne,
    clear,
    deleteSelected,
    isSelected: (id: string) => selectedIds.includes(id),
  };
}

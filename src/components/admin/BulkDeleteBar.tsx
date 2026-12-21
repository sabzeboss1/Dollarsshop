"use client";

import { Trash2 } from "lucide-react";

interface BulkDeleteBarProps {
  totalCount: number;
  selectedCount: number;
  allSelected: boolean;
  busy: boolean;
  onToggleAll: () => void;
  onClear: () => void;
  onDelete: () => void;
  feedback?: string | null;
  itemLabel?: string;
}

export function BulkDeleteBar({
  totalCount,
  selectedCount,
  allSelected,
  busy,
  onToggleAll,
  onClear,
  onDelete,
  feedback,
  itemLabel = "élément",
}: BulkDeleteBarProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[#faf8f5] border border-gray-200 rounded-xl px-4 py-2.5 text-xs">
        <label className="inline-flex items-center gap-2 font-medium text-gray-800 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={totalCount > 0 && allSelected}
            onChange={onToggleAll}
            disabled={totalCount === 0}
            className="w-4 h-4 rounded border-gray-300 accent-black cursor-pointer"
          />
          <span>Tout sélectionner ({totalCount})</span>
        </label>

        {selectedCount > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900">
              <span className="bg-[#d7aa52] text-black font-bold px-2 py-0.5 rounded-full text-[11px]">
                {selectedCount}
              </span>
              <span>
                {itemLabel}
                {selectedCount > 1 ? "s" : ""} sélectionné{selectedCount > 1 ? "s" : ""}
              </span>
            </span>
            <button
              type="button"
              onClick={onClear}
              className="text-gray-500 hover:text-black underline cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold px-3.5 py-1.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{busy ? "Suppression..." : `Supprimer (${selectedCount})`}</span>
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium rounded-xl px-4 py-2.5">
          {feedback}
        </div>
      )}
    </div>
  );
}

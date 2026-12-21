"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard, type ProductCardData } from "./ProductCard";

interface NewArrivalsSectionProps {
  products: ProductCardData[];
}

export function NewArrivalsSection({ products }: NewArrivalsSectionProps) {
  const pageSize = 4;
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const visible = products.slice(page * pageSize, page * pageSize + pageSize);

  return (
    <section
      className="py-8 sm:py-16 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8"
      data-purpose="new-arrivals"
    >
      <div className="flex items-center justify-between mb-5 sm:mb-8 gap-2">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <h2 className="font-serif-title text-xl sm:text-3xl font-bold text-gray-900">
            Nouveautés
          </h2>
          <span className="inline-block bg-[#fcf6e8] text-[#a47b2c] border border-[#e8d6ad] text-[9px] sm:text-[10px] tracking-wider uppercase font-semibold px-2 py-0.5 rounded">
            Dernières créations
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-label="Précédent"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded border border-gray-200 flex items-center justify-center text-gray-500 hover:border-black hover:text-black transition disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            aria-label="Suivant"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded border border-gray-200 flex items-center justify-center text-gray-500 hover:border-black hover:text-black transition disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

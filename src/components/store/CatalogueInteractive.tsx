"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { ProductCard, type ProductCardData } from "./ProductCard";

export interface CatalogItem extends ProductCardData {
  sku: string;
  material: string;
  shortDesc: string;
  categorySlug: string;
  categoryName: string;
  isNew: boolean;
}

interface CatalogueInteractiveProps {
  products: CatalogItem[];
  totalCount: number;
  categories: { id: string; name: string; slug: string }[];
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: string;
}

export function CatalogueInteractive({
  products,
  totalCount,
  categories,
  initialQuery = "",
  initialCategory = "",
  initialSort = "recent",
}: CatalogueInteractiveProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [sort, setSort] = useState(initialSort);
  const isFirstMount = useRef(true);

  const pushFilters = (nextQ: string, nextCat: string, nextSort: string) => {
    const qs = new URLSearchParams();
    if (nextQ.trim()) qs.set("q", nextQ.trim());
    if (nextCat) qs.set("categorie", nextCat);
    if (nextSort && nextSort !== "recent") qs.set("tri", nextSort);
    const str = qs.toString();
    router.push(str ? `/catalogue?${str}` : "/catalogue");
  };

  // Debounced server-side search so 1000+ products stay instant
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    const timer = setTimeout(() => {
      pushFilters(query, categorySlug, sort);
    }, 280);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const hasFilters = Boolean(query || categorySlug || sort !== "recent");

  const resetAll = () => {
    setQuery("");
    setCategorySlug("");
    setSort("recent");
    router.push("/catalogue");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Server-synced Filters sidebar */}
      <aside className="lg:col-span-1 space-y-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
              Recherche instantanée
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nom, matière, SKU..."
                className="w-full text-sm pl-9 pr-8 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-black"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    pushFilters("", categorySlug, sort);
                  }}
                  aria-label="Effacer"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
              Catégorie
            </label>
            <select
              value={categorySlug}
              onChange={(e) => {
                const next = e.target.value;
                setCategorySlug(next);
                pushFilters(query, next, sort);
              }}
              className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-black"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-2">
              Trier par
            </label>
            <select
              value={sort}
              onChange={(e) => {
                const next = e.target.value;
                setSort(next);
                pushFilters(query, categorySlug, next);
              }}
              className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-black"
            >
              <option value="recent">Nouveautés</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="w-full py-2 text-xs font-medium border border-gray-300 rounded-lg text-gray-700 hover:border-black hover:text-black transition cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>
      </aside>

      {/* Paginated B2C Products Grid */}
      <div className="lg:col-span-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6 pb-4 border-b border-gray-200">
          <p className="text-xs text-gray-600">
            <span className="font-semibold text-gray-900">{totalCount}</span> création
            {totalCount > 1 ? "s" : ""} disponible{totalCount > 1 ? "s" : ""}
            {query.trim() && (
              <span>
                {" "}
                pour <strong className="text-gray-900">« {query.trim()} »</strong>
              </span>
            )}
          </p>
        </div>

        {products.length === 0 ? (
          <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-12 text-center">
            <p className="font-serif-title text-lg font-bold text-gray-900">
              Aucun bijou ne correspond à cette recherche
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Essayez un autre mot-clé ou réinitialisez les filtres.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-4 bg-black text-white text-xs font-medium px-5 py-2.5 rounded-lg cursor-pointer"
            >
              Afficher tout le catalogue
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

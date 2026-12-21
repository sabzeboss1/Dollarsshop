"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, Menu, X, Loader2, ArrowUpRight, Building2, Tag, Sparkles } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useCartStore } from "@/store/cart";
import { formatXaf } from "@/lib/utils";

interface SearchProductHit {
  id: string;
  name: string;
  slug: string;
  sku: string;
  priceXaf: number;
  stockQty: number;
  categoryName: string;
  imageUrl: string;
}

interface SearchResponse {
  products: SearchProductHit[];
  categories: { id: string; name: string; slug: string }[];
  professions: { id: string; name: string; slug: string; badgeLabel: string }[];
  corporate: { id: string; name: string; slug: string }[];
}

const EMPTY_RESULTS: SearchResponse = {
  products: [],
  categories: [],
  professions: [],
  corporate: [],
};

export function Header({ logoUrl = "/images/logo.png" }: { logoUrl?: string }) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);

  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResponse>(EMPTY_RESULTS);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 1) {
      setResults(EMPTY_RESULTS);
      setIsSearching(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    setIsSearching(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data: SearchResponse = await res.json();
          setResults(data);
          setActiveIndex(-1);
        }
      } catch {
        // Ignore aborted fetch
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const totalItems = mounted ? items.reduce((acc, item) => acc + item.quantity, 0) : 0;

  const hasAnyResults =
    results.products.length > 0 ||
    results.categories.length > 0 ||
    results.professions.length > 0 ||
    results.corporate.length > 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && results.products[activeIndex]) {
      const hit = results.products[activeIndex];
      setShowDropdown(false);
      setMobileMenuOpen(false);
      router.push(`/bijoux/${hit.slug}`);
      return;
    }
    const trimmed = query.trim();
    setShowDropdown(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/catalogue?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/catalogue");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown || results.products.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % results.products.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? results.products.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  const renderResultsDropdown = (onNavigate: () => void) => (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50">
      {isSearching && !hasAnyResults ? (
        <div className="px-4 py-4 flex items-center gap-2 text-xs text-gray-500">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#b58b38]" />
          <span>Recherche en temps réel...</span>
        </div>
      ) : hasAnyResults ? (
        <div className="max-h-[440px] overflow-y-auto divide-y divide-gray-100">
          {/* Products */}
          {results.products.length > 0 && (
            <div>
              <p className="px-4 pt-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                Bijoux ({results.products.length})
              </p>
              <ul className="divide-y divide-gray-100">
                {results.products.map((hit, idx) => (
                  <li key={hit.id}>
                    <Link
                      href={`/bijoux/${hit.slug}`}
                      onClick={onNavigate}
                      className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                        idx === activeIndex ? "bg-[#faf8f5]" : "hover:bg-[#faf8f5]"
                      }`}
                    >
                      <div className="w-11 h-11 bg-gray-50 rounded-lg border border-gray-200 overflow-hidden shrink-0">
                        <Image
                          src={hit.imageUrl}
                          alt={hit.name}
                          width={44}
                          height={44}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-gray-900 truncate">{hit.name}</p>
                        <p className="text-[11px] text-gray-500 truncate">
                          {hit.categoryName} • <span className="font-mono">{hit.sku}</span>
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#b58b38] shrink-0">
                        {formatXaf(hit.priceXaf)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Categories & Professions */}
          {(results.categories.length > 0 || results.professions.length > 0) && (
            <div className="px-4 py-3 bg-[#faf8f5]/70 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                Catégories &amp; Corps de métier
              </p>
              <div className="flex flex-wrap gap-1.5">
                {results.categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    onClick={onNavigate}
                    className="inline-flex items-center gap-1 text-xs font-medium bg-white border border-gray-200 hover:border-black px-2.5 py-1 rounded-lg text-gray-800 transition"
                  >
                    <Tag className="w-3 h-3 text-[#b58b38]" />
                    <span>{cat.name}</span>
                  </Link>
                ))}
                {results.professions.map((prof) => (
                  <Link
                    key={prof.id}
                    href={`/metiers/${prof.slug}`}
                    onClick={onNavigate}
                    className="inline-flex items-center gap-1 text-xs font-medium bg-[#fcf6e8] border border-[#e8d6ad] hover:border-black px-2.5 py-1 rounded-lg text-[#9b7424] transition"
                  >
                    <span>{prof.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Corporate */}
          {results.corporate.length > 0 && (
            <div className="px-4 py-3 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                Espace Corporate DB Industrie
              </p>
              <div className="flex flex-wrap gap-1.5">
                {results.corporate.map((corp) => (
                  <Link
                    key={corp.id}
                    href={`/corporate?gamme=${encodeURIComponent(corp.name)}`}
                    onClick={onNavigate}
                    className="inline-flex items-center gap-1 text-xs font-medium bg-[#141414] text-[#d7aa52] px-2.5 py-1 rounded-lg hover:bg-neutral-800 transition"
                  >
                    <Building2 className="w-3 h-3" />
                    <span>{corp.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Footer link */}
          <Link
            href={`/catalogue?q=${encodeURIComponent(query.trim())}`}
            onClick={onNavigate}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-gray-900 hover:bg-gray-50 transition-colors"
          >
            <span>Voir tous les résultats pour « {query.trim()} »</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="px-4 py-4 text-xs text-gray-600 leading-relaxed">
          Nous n&rsquo;avons pas trouvé ce modèle. Envoyez-nous une photo, nous pouvons peut-être
          le créer.
        </div>
      )}
    </div>
  );

  return (
    <header
      className="sticky top-0 z-40 bg-white border-b border-gray-200"
      data-purpose="site-header"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0 group"
          aria-label="Accueil Dollars Bijoux"
        >
          <span className="sm:hidden">
            <BrandLogo height={34} src={logoUrl} />
          </span>
          <span className="hidden sm:inline-flex">
            <BrandLogo height={48} src={logoUrl} />
          </span>
        </Link>

        {/* Real-time Search Input Container (Desktop) */}
        <div className="flex-1 max-w-xl mx-4 hidden md:block relative" ref={searchBoxRef}>
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              {isSearching ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#b58b38]" />
              ) : (
                <Search className="w-4 h-4" strokeWidth={1.75} />
              )}
            </div>
            <input
              type="text"
              value={query}
              onFocus={() => setShowDropdown(true)}
              onKeyDown={handleKeyDown}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="Rechercher une chaîne, une bague, un métier..."
              aria-label="Rechercher un bijou en temps réel"
              className="w-full pl-10 pr-9 py-2 text-xs sm:text-sm bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#c59a3f]/40 focus:border-[#c59a3f] focus:bg-white transition-all text-gray-800 placeholder-gray-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setResults(EMPTY_RESULTS);
                }}
                aria-label="Effacer la recherche"
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-black cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {showDropdown && query.trim().length >= 1 && (
            <div className="absolute left-0 right-0 mt-2">
              {renderResultsDropdown(() => setShowDropdown(false))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-gray-700 mr-1">
            <Link href="/catalogue" className="hover:text-black transition-colors">
              Catalogue
            </Link>
            <Link href="/corporate" className="hover:text-black transition-colors">
              Entreprises
            </Link>
            <Link
              href="/a-propos"
              className="inline-flex items-center gap-1.5 bg-[#d7aa52] hover:bg-[#c59a3f] text-black font-bold px-3.5 py-1.5 rounded-full shadow-sm border border-[#b58b38]/40 transition-all hover:scale-[1.03]"
            >
              <Sparkles className="w-3.5 h-3.5 text-black shrink-0" strokeWidth={2} />
              <span>Notre atelier</span>
            </Link>
            <Link href="/suivi" className="hover:text-black transition-colors">
              Suivre ma commande
            </Link>
          </nav>

          <span className="hidden sm:inline-flex items-center text-xs font-semibold text-gray-700">
            XAF (FCFA)
          </span>

          <span className="hidden sm:inline-block h-4 w-px bg-gray-200" />

          <button
            type="button"
            onClick={openDrawer}
            className="flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-800 hover:text-black py-1 px-2 rounded-lg transition-colors cursor-pointer"
            aria-label="Ouvrir le panier"
          >
            <ShoppingCart className="w-5 h-5 text-gray-700" strokeWidth={1.75} />
            <span className="font-medium hidden sm:inline">Panier</span>
            <span className="bg-[#d2a348] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
              {totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:border-black hover:text-black transition"
            aria-label="Menu mobile"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Compact real-time mobile search strip directly visible */}
      <div className="md:hidden px-3 pb-2.5 relative">
        <form onSubmit={handleSearchSubmit} className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            {isSearching ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#b58b38]" />
            ) : (
              <Search className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
          </div>
          <input
            type="text"
            value={query}
            onFocus={() => setShowDropdown(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
            }}
            placeholder="Rechercher une chaîne, une bague, un métier..."
            className="w-full pl-8 pr-8 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-full focus:outline-none focus:border-[#c59a3f] focus:bg-white text-gray-800 placeholder-gray-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setResults(EMPTY_RESULTS);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              aria-label="Effacer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>
        {showDropdown && !mobileMenuOpen && query.trim().length >= 1 && (
          <div className="absolute left-3 right-3 mt-1.5 z-50">
            {renderResultsDropdown(() => setShowDropdown(false))}
          </div>
        )}
      </div>

      {/* Mobile drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-3">
          <nav className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs font-medium text-gray-800">
            <Link href="/catalogue" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-gray-100">
              Catalogue
            </Link>
            <Link href="/corporate" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-gray-100">
              Entreprises
            </Link>
            <Link
              href="/a-propos"
              onClick={() => setMobileMenuOpen(false)}
              className="col-span-2 my-1.5 inline-flex items-center justify-center gap-1.5 bg-[#d7aa52] hover:bg-[#c59a3f] text-black font-bold py-2.5 px-4 rounded-lg shadow-sm transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-black shrink-0" strokeWidth={2} />
              <span>Notre atelier</span>
            </Link>
            <Link href="/suivi" onClick={() => setMobileMenuOpen(false)} className="py-2 border-b border-gray-100">
              Suivre ma commande
            </Link>
            <Link href="/#metiers" onClick={() => setMobileMenuOpen(false)} className="py-2">
              Corps de métier
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="py-2">
              Contact
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

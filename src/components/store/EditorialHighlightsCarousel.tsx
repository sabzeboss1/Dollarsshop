"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HighlightSlide {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  ctaLabel: string;
  ctaHref: string;
  variant: "dark" | "gold" | "cream";
}

const SLIDES: HighlightSlide[] = [
  {
    id: "mon-voeu-2027",
    eyebrow: "Offre de fin d'année",
    title: "Mon Vœu 2027",
    text: "Un médaillon gravé de votre vœu, ou de celui de votre enfant. Jusqu'au 2 janvier 2027.",
    ctaLabel: "Écrire mon vœu",
    ctaHref: "/categories/medaillons-graves",
    variant: "dark",
  },
  {
    id: "db-card",
    eyebrow: "Carte cadeau DB-CARD",
    title: "Vous offrez, la personne choisit",
    text: "De 5 000 à 100 000 FCFA, valable 6 mois et renouvelable.",
    ctaLabel: "Offrir une carte",
    ctaHref: "/categories/cartes-cadeaux-db-card",
    variant: "gold",
  },
  {
    id: "notre-histoire",
    eyebrow: "Notre histoire",
    title: "Tout a commencé dans une cuisine",
    text: "En 2014, nous fabriquions nos premiers bijoux à la main, dans une cuisine. Notre envie n'a pas changé : que chacun puisse porter un bijou fait ici, à un prix juste.",
    ctaLabel: "Découvrir l'atelier",
    ctaHref: "/a-propos",
    variant: "cream",
  },
  {
    id: "avis-clients",
    eyebrow: "Avis clients",
    title: "Ils portent leur histoire",
    text: "Avis réels uniquement, avec prénom, ville et photo, publiés avec l'accord du client.",
    ctaLabel: "Laisser un avis",
    ctaHref: "/catalogue",
    variant: "cream",
  },
];

export function EditorialHighlightsCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % SLIDES.length);

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      {/* Viewport */}
      <div className="overflow-hidden rounded-xl">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${activeIdx * 100}%)` }}
        >
          {SLIDES.map((slide) => {
            const isDark = slide.variant === "dark";
            const isGold = slide.variant === "gold";
            return (
              <div key={slide.id} className="w-full shrink-0">
                <div
                  className={`rounded-xl p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-8 border min-h-[156px] sm:min-h-[144px] ${
                    isDark
                      ? "bg-[#1d1d1f] text-white border-neutral-800"
                      : isGold
                      ? "bg-white text-[#1d1d1f] border-[#e5d5b0]"
                      : "bg-[#faf8f5] text-[#1d1d1f] border-gray-200"
                  }`}
                >
                  <div className="max-w-2xl">
                    <p
                      className={`text-[10px] tracking-[0.2em] font-bold uppercase mb-1.5 ${
                        isDark ? "text-[#c59a3f]" : "text-[#b58b38]"
                      }`}
                    >
                      {slide.eyebrow}
                    </p>
                    <h3
                      className={`font-serif-title text-xl sm:text-2xl font-bold ${
                        isDark ? "text-white" : "text-[#1d1d1f]"
                      }`}
                    >
                      {slide.title}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${
                        isDark ? "text-neutral-300" : "text-gray-600"
                      }`}
                    >
                      {slide.text}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <Link
                      href={slide.ctaHref}
                      className={`inline-flex items-center justify-center text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg transition ${
                        isDark
                          ? "bg-[#d7aa52] hover:bg-[#c59a3f] text-black"
                          : isGold
                          ? "bg-black hover:bg-neutral-800 text-white"
                          : "border border-gray-300 hover:border-black bg-white text-gray-900"
                      }`}
                    >
                      {slide.ctaLabel}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls: Dots + Prev/Next */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {SLIDES.map((slide, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Afficher ${slide.title}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  active ? "w-7 bg-[#b58b38]" : "w-2 bg-gray-300 hover:bg-gray-400"
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Précédent"
            className="p-1.5 rounded-lg border border-gray-200 hover:border-black bg-white text-gray-700 hover:text-black transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Suivant"
            className="p-1.5 rounded-lg border border-gray-200 hover:border-black bg-white text-gray-700 hover:text-black transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}

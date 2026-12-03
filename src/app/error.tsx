"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#faf8f5] px-4 py-16">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm">
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          INCIDENT TECHNIQUE
        </p>
        <h1 className="font-serif-title text-2xl font-bold text-gray-900 mt-2">
          Une erreur inattendue est survenue
        </h1>
        <p className="text-xs text-gray-600 mt-2">
          Veuillez réessayer ou revenir à la page d&apos;accueil.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-black text-white text-xs font-semibold px-5 py-2.5 rounded-lg cursor-pointer"
          >
            Réessayer
          </button>
          <Link
            href="/"
            className="border border-gray-300 hover:border-black text-gray-800 text-xs font-medium px-5 py-2.5 rounded-lg"
          >
            Accueil
          </Link>
        </div>
      </div>
    </div>
  );
}

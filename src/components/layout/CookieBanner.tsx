"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const COOKIE_CONSENT_KEY = "dollars-bijoux-cookie-consent-v1";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleChoice = (choice: "accepted" | "rejected") => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-40 bg-[#141414] text-white border border-neutral-800 rounded-xl p-4 shadow-xl"
    >
      <p className="text-xs text-neutral-200 leading-relaxed">
        Nous utilisons des cookies pour faire fonctionner le site et mesurer nos publicités.{" "}
        <Link href="/confidentialite" className="underline text-[#d7aa52] hover:text-white">
          En savoir plus
        </Link>
      </p>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleChoice("accepted")}
          className="bg-[#d7aa52] hover:bg-[#c59a3f] text-black text-xs font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
        >
          Accepter
        </button>
        <button
          type="button"
          onClick={() => handleChoice("rejected")}
          className="border border-neutral-600 hover:border-white text-neutral-200 hover:text-white text-xs font-medium px-4 py-2 rounded-lg transition cursor-pointer"
        >
          Refuser
        </button>
      </div>
    </div>
  );
}

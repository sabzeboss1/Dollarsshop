"use client";

import { useState } from "react";
import { RefreshCw, CheckCircle2 } from "lucide-react";

export function SeoRevalidateButton() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleRevalidate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/admin/seo/revalidate", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setResult(`${data.revalidatedCount} URLs et sitemap.xml régénérés à l'instant.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        disabled={loading}
        onClick={handleRevalidate}
        className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition disabled:opacity-50 cursor-pointer"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
        <span>{loading ? "Régénération..." : "Actualiser Sitemap & Cache SEO"}</span>
      </button>
      {result && (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="w-4 h-4" />
          {result}
        </span>
      )}
    </div>
  );
}

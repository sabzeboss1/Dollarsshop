"use client";

import { useState } from "react";
import { Star, CheckCircle2 } from "lucide-react";

export interface PublicReview {
  id: string;
  authorName: string;
  authorCity: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ProductReviewsSectionProps {
  productId: string;
  productName: string;
  reviews: PublicReview[];
}

export function ProductReviewsSection({
  productId,
  productName,
  reviews,
}: ProductReviewsSectionProps) {
  const [authorName, setAuthorName] = useState("");
  const [authorCity, setAuthorCity] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const avg =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, authorName, authorCity, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'envoyer votre avis.");
        return;
      }
      setFeedback(data.message);
      setAuthorName("");
      setAuthorCity("");
      setRating(5);
      setComment("");
    } catch {
      setError("Erreur réseau.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-14 pt-12 border-t border-gray-200 space-y-8" id="avis">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-1">
            AVIS CLIENTS VÉRIFIÉS
          </p>
          <h2 className="font-serif-title text-2xl font-bold text-gray-900">
            Retours sur {productName}
          </h2>
        </div>

        {avg && (
          <div className="flex items-center gap-2.5 bg-[#faf8f5] border border-[#e8d6ad] px-4 py-2 rounded-xl">
            <div className="flex items-center gap-0.5 text-[#c59a3f]">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className="w-4 h-4"
                  fill={s <= Math.round(Number(avg)) ? "#c59a3f" : "none"}
                  strokeWidth={1.75}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-gray-900">{avg} / 5</span>
            <span className="text-xs text-gray-500">({reviews.length} avis)</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Existing approved reviews */}
        <div className="lg:col-span-2 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-[#faf8f5] border border-gray-200 rounded-xl p-8 text-center">
              <p className="text-sm font-semibold text-gray-900">Aucun avis publié pour l&apos;instant</p>
              <p className="text-xs text-gray-500 mt-1">
                Vous avez déjà acquis cette pièce ? Soyez le premier à partager votre retour.
              </p>
            </div>
          ) : (
            reviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-white border border-gray-200 rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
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
                      <span className="text-[11px] text-gray-400">• {rev.authorCity}</span>
                    )}
                  </div>
                  <time className="text-[11px] text-gray-400">
                    {new Date(rev.createdAt).toLocaleDateString("fr-FR")}
                  </time>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{rev.comment}</p>
              </article>
            ))
          )}
        </div>

        {/* Submit new review */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 space-y-4 h-fit"
        >
          <h3 className="font-serif-title text-base font-bold text-gray-900">
            Laisser un avis
          </h3>

          {feedback && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{feedback}</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Note *</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className="p-1 cursor-pointer"
                  aria-label={`${s} étoiles`}
                >
                  <Star
                    className="w-5 h-5 text-[#c59a3f]"
                    fill={s <= rating ? "#c59a3f" : "none"}
                    strokeWidth={1.75}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Votre nom *</label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Ex. Serge K."
                className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Ville</label>
              <input
                type="text"
                value={authorCity}
                onChange={(e) => setAuthorCity(e.target.value)}
                placeholder="Ex. Douala"
                className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Votre avis *</label>
            <textarea
              rows={3}
              required
              minLength={8}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Qualité de la finition, gravure, délai de livraison..."
              className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-black hover:bg-neutral-800 text-white text-xs font-semibold py-2.5 rounded-lg transition cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Envoi..." : "Publier mon avis"}
          </button>
        </form>
      </div>
    </section>
  );
}

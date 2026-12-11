"use client";

import { useState } from "react";
import { Star, CheckCircle2, Camera, ShieldCheck, ChevronDown, Plus } from "lucide-react";

export interface PublicReview {
  id: string;
  authorName: string;
  authorCity: string | null;
  rating: number;
  comment: string;
  photos?: string[];
  adminReply?: string | null;
  isVerified?: boolean;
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
  const [formOpen, setFormOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [authorCity, setAuthorCity] = useState("");
  const [orderReference, setOrderReference] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const avg =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const visibleReviews = showAll ? reviews : reviews.slice(0, 2);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || photos.length >= 3) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur d'envoi de la photo.");
        return;
      }
      setPhotos((prev) => [...prev, data.url]);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          authorName,
          authorCity,
          orderReference,
          rating,
          comment,
          photos,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'envoyer votre avis.");
        return;
      }
      setFeedback(data.message);
      setAuthorName("");
      setAuthorCity("");
      setOrderReference("");
      setRating(5);
      setComment("");
      setPhotos([]);
    } catch {
      setError("Erreur réseau.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="mt-10 pt-8 border-t border-gray-200 space-y-4"
      id="avis"
    >
      {/* Compact Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif-title text-lg sm:text-xl font-bold text-gray-900">
            Avis clients
          </h2>
          {avg ? (
            <div className="inline-flex items-center gap-1.5 bg-[#faf8f5] border border-[#e8d6ad] px-2.5 py-1 rounded-lg text-xs">
              <Star className="w-3.5 h-3.5 text-[#c59a3f]" fill="#c59a3f" strokeWidth={1.75} />
              <span className="font-bold text-gray-900">{avg}/5</span>
              <span className="text-gray-500">({reviews.length})</span>
            </div>
          ) : (
            <span className="text-xs text-gray-400">Aucun avis pour l&apos;instant</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setFormOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black bg-white text-gray-900 text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#b58b38]" />
          <span>{formOpen ? "Fermer le formulaire" : "Laisser un avis"}</span>
        </button>
      </div>

      {/* Collapsible Compact Review Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#faf8f5] border border-gray-200 rounded-xl p-4 sm:p-5 space-y-3"
        >
          {feedback && (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
          {error && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-gray-700">Votre note sur {productName} :</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  className="p-0.5 cursor-pointer"
                  aria-label={`${s} étoiles`}
                >
                  <Star
                    className="w-4 h-4 text-[#c59a3f]"
                    fill={s <= rating ? "#c59a3f" : "none"}
                    strokeWidth={1.75}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Votre nom *"
              className="text-xs px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
            <input
              type="text"
              value={authorCity}
              onChange={(e) => setAuthorCity(e.target.value)}
              placeholder="Ville (ex. Douala)"
              className="text-xs px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
            <input
              type="text"
              value={orderReference}
              onChange={(e) => setOrderReference(e.target.value)}
              placeholder="Réf. CMD-... (badge vérifié)"
              className="text-xs font-mono px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
          </div>

          <textarea
            rows={2}
            required
            minLength={8}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Partagez votre retour (qualité, gravure, livraison)..."
            className="w-full text-xs px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-800 bg-white border border-gray-300 hover:border-black px-3 py-1.5 rounded-lg cursor-pointer">
              <Camera className="w-3.5 h-3.5 text-[#b58b38]" />
              <span>{uploading ? "Import..." : `Photo (${photos.length}/3)`}</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                disabled={photos.length >= 3 || uploading}
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-2 rounded-lg transition cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Envoi..." : "Publier"}
            </button>
          </div>
        </form>
      )}

      {/* Compact 2-Column Review Cards */}
      {visibleReviews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleReviews.map((rev) => (
            <article
              key={rev.id}
              className="bg-white border border-gray-200 rounded-xl p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="flex items-center gap-0.5 text-[#c59a3f]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className="w-3 h-3"
                        fill={s <= rev.rating ? "#c59a3f" : "none"}
                        strokeWidth={1.75}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-gray-900">{rev.authorName}</span>
                  {rev.authorCity && (
                    <span className="text-[11px] text-gray-400">• {rev.authorCity}</span>
                  )}
                  {rev.isVerified && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                      <ShieldCheck className="w-2.5 h-2.5" /> Vérifié
                    </span>
                  )}
                </div>
                <time className="text-[10px] text-gray-400">
                  {new Date(rev.createdAt).toLocaleDateString("fr-FR")}
                </time>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">{rev.comment}</p>

              {rev.photos && rev.photos.length > 0 && (
                <div className="flex gap-1.5 pt-0.5">
                  {rev.photos.map((url, idx) => (
                    <a key={idx} href={url} target="_blank" rel="noopener noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Photo client ${rev.authorName}`}
                        className="w-11 h-11 object-cover rounded border border-gray-200"
                      />
                    </a>
                  ))}
                </div>
              )}

              {rev.adminReply && (
                <p className="text-[11px] text-gray-600 bg-[#faf8f5] border-l-2 border-[#c59a3f] px-2.5 py-1.5 rounded-r">
                  <strong className="text-gray-900">Atelier :</strong> {rev.adminReply}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {reviews.length > 2 && (
        <button
          type="button"
          onClick={() => setShowAll((s) => !s)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 hover:text-black cursor-pointer"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showAll ? "rotate-180" : ""}`} />
          <span>{showAll ? "Réduire les avis" : `Voir tous les avis (${reviews.length})`}</span>
        </button>
      )}
    </section>
  );
}

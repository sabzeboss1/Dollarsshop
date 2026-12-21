"use client";

import { useState } from "react";
import { Upload, Check, CheckCircle2, MessageCircle } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/utils";

interface ContactFormClientProps {
  whatsappNumber?: string;
  initialSubject?: string;
}

export function ContactFormClient({ whatsappNumber, initialSubject }: ContactFormClientProps) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState(
    initialSubject === "proposer-mon-metier"
      ? "Bonjour, je souhaite proposer mon corps de métier : "
      : ""
  );
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible de joindre la photo.");
        return;
      }
      setPhotoUrl(data.url);
      setPhotoName(file.name);
    } catch {
      setError("Erreur lors de l'envoi de la photo.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2 || whatsapp.trim().length < 6 || message.trim().length < 5) {
      setError("Veuillez remplir votre nom, votre numéro WhatsApp et votre message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: initialSubject === "proposer-mon-metier" ? "PROPOSER_METIER" : "CONTACT",
          name,
          whatsapp,
          city,
          message,
          photoUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Impossible d'envoyer votre message.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    const waText = [
      `Bonjour Dollars Bijoux, je vous écris depuis la page Contact.`,
      `Nom : ${name}`,
      `WhatsApp : ${whatsapp}`,
      city ? `Ville : ${city}` : "",
      `Message : ${message}`,
      photoUrl ? `Photo jointe : ${window.location.origin}${photoUrl}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <h2 className="font-serif-title text-xl sm:text-2xl font-bold text-gray-900">
          Message envoyé
        </h2>
        <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
          Merci, nous avons bien reçu votre message. Nous vous répondons pendant nos heures
          d&rsquo;ouverture.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppLink(waText, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-5 py-2.5 rounded-lg transition"
          >
            <MessageCircle className="w-4 h-4 text-[#d7aa52]" />
            <span>Envoyer aussi sur WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage("");
              setPhotoUrl("");
              setPhotoName("");
            }}
            className="text-xs font-medium text-gray-600 hover:text-black underline cursor-pointer"
          >
            Envoyer un autre message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-8 space-y-4 shadow-sm"
    >
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className="text-xs font-semibold text-gray-900">Votre nom *</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Votre nom"
            className="mt-1.5 w-full bg-white border border-gray-300 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-gray-900"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-gray-900">Votre numéro WhatsApp *</span>
          <input
            type="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="Ex. 694 57 76 71"
            className="mt-1.5 w-full bg-white border border-gray-300 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-gray-900"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-xs font-semibold text-gray-900">Votre ville</span>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Yaoundé, Douala, Bafoussam..."
          className="mt-1.5 w-full bg-white border border-gray-300 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-gray-900"
        />
      </label>

      <label className="block">
        <span className="text-xs font-semibold text-gray-900">Votre message *</span>
        <textarea
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Décrivez votre bijou, le prénom, la date ou votre idée..."
          className="mt-1.5 w-full bg-white border border-gray-300 focus:border-black focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-gray-900"
        />
      </label>

      <div>
        <span className="block text-xs font-semibold text-gray-900 mb-1.5">Joindre une photo</span>
        <div className="bg-[#faf8f5] border border-dashed border-gray-300 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-gray-600">
            {photoUrl ? (
              <span className="text-emerald-700 font-semibold inline-flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                Photo jointe : {photoName}
              </span>
            ) : (
              <span>Un croquis, une photo ou un modèle qui vous inspire (facultatif)</span>
            )}
          </div>
          <label className="inline-flex items-center gap-1.5 bg-white border border-gray-300 hover:border-black px-3.5 py-2 rounded-lg text-xs font-semibold text-gray-900 cursor-pointer transition">
            <Upload className="w-3.5 h-3.5 text-[#b58b38]" />
            <span>{uploading ? "Envoi..." : photoUrl ? "Changer" : "Joindre une photo"}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={uploading || submitting}
          className="w-full sm:w-auto bg-black hover:bg-neutral-800 text-white text-sm font-semibold px-8 py-3 rounded-lg transition disabled:opacity-50 cursor-pointer"
        >
          {submitting ? "Envoi..." : "Envoyer"}
        </button>
      </div>
    </form>
  );
}

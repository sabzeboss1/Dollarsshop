import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions légales — Dollars Bijoux SARL",
  description: "Mentions légales du site Dollars Bijoux SARL (Unité de production : DB INDUSTRY).",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
          INFORMATIONS LÉGALES
        </p>
        <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
          Mentions légales
        </h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 text-sm text-gray-700 leading-relaxed space-y-4">
        <p>
          Ce site est édité par <strong>Dollars Bijoux SARL</strong>, RCCM{" "}
          <strong>RC/YAO/2023/B/1224</strong>, NUI <strong>M062318479255W</strong>.
        </p>
        <p>
          <strong>Siège :</strong> Yaoundé, Cameroun (adresse du siège à confirmer).
        </p>
        <p>
          <strong>E-mail :</strong>{" "}
          <a
            href="mailto:direction@dollarsbijoux.com"
            className="text-gray-900 underline hover:text-[#b58b38]"
          >
            direction@dollarsbijoux.com
          </a>
        </p>
        <p>
          <strong>Responsable de la publication :</strong> Clotaire Rémy Sielinou Ngameni.
        </p>
        <p>
          <strong>Hébergeur :</strong> [nom et adresse à compléter par le développeur].
        </p>
        <p>
          Les photos, dessins et textes du site appartiennent à Dollars Bijoux, sauf mention
          contraire.
        </p>
      </div>
    </div>
  );
}

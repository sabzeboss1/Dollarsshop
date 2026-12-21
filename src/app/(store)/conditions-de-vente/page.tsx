import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions de vente — Dollars Bijoux SARL",
  description:
    "Conditions générales de vente de Dollars Bijoux SARL : prix en FCFA, acompte de 70 % sur les bijoux personnalisés, délais, réception et service après-vente.",
  alternates: { canonical: "/conditions-de-vente" },
};

const ARTICLES = [
  {
    num: 1,
    title: "Prix.",
    text: "Les prix sont en francs CFA. Les frais de livraison sont indiqués avant le paiement.",
  },
  {
    num: 2,
    title: "Commande.",
    text: "Elle est ferme après validation du modèle, du texte, de la taille et réception du paiement. Pour toute commande personnalisée, un acompte de 70 % est obligatoire avant le début de la fabrication.",
  },
  {
    num: 3,
    title: "Personnalisation.",
    text: "Le client vérifie l'orthographe. Le texte validé est gravé tel quel.",
  },
  {
    num: 4,
    title: "Délais.",
    text: "Ils courent à partir de la validation et, pour un bijou personnalisé, de la réception de l'acompte. En cas de retard, le client est prévenu.",
  },
  {
    num: 5,
    title: "Réception.",
    text: "Le client vérifie son bijou à la remise et signale tout problème dès la réception, avec photo.",
  },
  {
    num: 6,
    title: "Échanges.",
    text: "Un bijou personnalisé n'est ni repris ni échangé, sauf erreur ou défaut de notre part.",
  },
  {
    num: 7,
    title: "Service après-vente.",
    text: "Il est gratuit.",
  },
  {
    num: 8,
    title: "Logos et images.",
    text: "Le client confirme avoir le droit d'utiliser les logos, photos et emblèmes qu'il nous envoie.",
  },
  {
    num: 9,
    title: "Réclamation.",
    text: "Nous cherchons d'abord une solution à l'amiable. À défaut, le droit camerounais s'applique.",
  },
];

export default function ConditionsDeVentePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
      <div>
        <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase mb-2">
          INFORMATIONS LÉGALES
        </p>
        <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900">
          Conditions de vente
        </h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
        <ol className="space-y-4 text-sm text-gray-700 leading-relaxed">
          {ARTICLES.map((art) => (
            <li key={art.num} className="flex gap-3">
              <span className="font-mono font-bold text-[#b58b38] shrink-0">{art.num}.</span>
              <p>
                <strong className="text-gray-900">{art.title}</strong> {art.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

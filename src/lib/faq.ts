export interface FaqItem {
  id: string;
  category: "COMMANDE" | "PAIEMENT" | "LIVRAISON" | "QUALITE" | "GRAVURE";
  question: string;
  answer: string;
}

export const STORE_FAQ: FaqItem[] = [
  {
    id: "etancheite-316l",
    category: "QUALITE",
    question: "Les bijoux en Acier 316L noircissent-ils ou craignent-ils l'eau ?",
    answer:
      "Non. Nos créations en acier inoxydable chirurgical 316L sont inaltérables, hypoallergéniques et résistent à l'eau, à la douche ainsi qu'à la transpiration sous climat tropical.",
  },
  {
    id: "delais-livraison",
    category: "LIVRAISON",
    question: "Quels sont les délais de fabrication et de livraison ?",
    answer:
      "Les bijoux prêts à expédier sont livrés en 24h à 48h à Douala et Yaoundé. Une gravure laser ajoute 1 à 2 jours ouvrés, une impression personnalisée 2 à 3 jours ouvrés. La date exacte estimée s'affiche directement sur chaque fiche produit selon votre ville.",
  },
  {
    id: "paiement-mobile-money",
    category: "PAIEMENT",
    question: "Comment payer par Orange Money ou MTN MoMo sur le site ?",
    answer:
      "Après validation de votre commande, notre code marchand officiel et le montant exact s'affichent. Effectuez votre dépôt, saisissez l'ID de transaction reçu par SMS (ou importez la capture) : notre équipe valide et lance immédiatement votre commande.",
  },
  {
    id: "paiement-livraison",
    category: "PAIEMENT",
    question: "Puis-je payer à la livraison ?",
    answer:
      "Oui, le paiement à la livraison est disponible pour les bijoux standards en stock. Pour les pièces personnalisées (gravure laser ou impression), un acompte Mobile Money sécurise le lancement en atelier et le solde se règle à la remise.",
  },
  {
    id: "suivi-commande",
    category: "COMMANDE",
    question: "Comment suivre l'avancement de ma commande sans appeler ?",
    answer:
      "Rendez-vous sur la page Suivi (/suivi) avec votre référence (CMD-..., MET-... ou ECH-...) ou votre numéro de téléphone. Vous recevez également un SMS à chaque étape clé.",
  },
  {
    id: "taille-bague",
    category: "GRAVURE",
    question: "Comment connaître ma taille de bague ou de bracelet ?",
    answer:
      "Chaque fiche produit intègre un Guide des tailles interactif (tableau mm / diamètre + vidéo explicative rapide) juste à côté du choix de taille.",
  },
  {
    id: "rupture-alerte",
    category: "COMMANDE",
    question: "Un bijou est en rupture de stock : comment être prévenu ?",
    answer:
      "Sur la fiche du bijou en rupture, laissez votre numéro dans « Me prévenir par SMS ». Dès que l'atelier remet la pièce en stock, vous recevez un SMS avec le lien direct.",
  },
];

export const PRODUCT_QUICK_FAQ: FaqItem[] = STORE_FAQ.filter((f) =>
  ["etancheite-316l", "delais-livraison", "paiement-mobile-money", "taille-bague"].includes(f.id)
);

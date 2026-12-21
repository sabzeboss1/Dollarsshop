export interface FaqItem {
  id: string;
  category: "COMMANDE" | "PAIEMENT" | "LIVRAISON" | "QUALITE" | "GRAVURE";
  question: string;
  answer: string;
}

export const STORE_FAQ: FaqItem[] = [
  {
    id: "comment-commander",
    category: "COMMANDE",
    question: "Comment commander ?",
    answer:
      "Choisissez votre bijou sur le site ou écrivez-nous sur WhatsApp. Nous validons ensemble le modèle, le texte et la taille avant de fabriquer.",
  },
  {
    id: "propre-modele",
    category: "GRAVURE",
    question: "Puis-je faire fabriquer mon propre modèle ?",
    answer:
      "Oui. Envoyez une photo, un croquis ou une simple idée. Vous recevez un dessin et un prix.",
  },
  {
    id: "acier-solide",
    category: "QUALITE",
    question: "L'acier inoxydable, est-ce solide ?",
    answer: "Oui. Il résiste bien à l'eau, à la transpiration et à l'usage quotidien.",
  },
  {
    id: "et-le-dore",
    category: "QUALITE",
    question: "Et le doré ?",
    answer:
      "C'est une couche dorée posée sur le métal. Elle dure plus longtemps si vous évitez parfum, crème, javel et frottements.",
  },
  {
    id: "entretien-bijou",
    category: "QUALITE",
    question: "Comment entretenir mon bijou ?",
    answer:
      "Eau tiède, un peu de savon doux, puis un chiffon sec. Rangez chaque bijou à part pour éviter les rayures.",
  },
  {
    id: "comment-payer",
    category: "PAIEMENT",
    question: "Comment payer ?",
    answer:
      "Pour tout bijou personnalisé, vous versez 70 % à la commande, par Orange Money ou MTN MoMo. La fabrication commence dès réception. À Yaoundé et Douala, vous payez les 30 % restants à la livraison. Pour les autres villes, vous les payez avant l'expédition (à confirmer). Un bijou non personnalisé peut être payé en entier à la livraison, à Yaoundé et Douala.",
  },
  {
    id: "livraison-autres-villes",
    category: "LIVRAISON",
    question: "Livrez-vous hors de Yaoundé et Douala ?",
    answer:
      "Oui, nous expédions vers les autres villes. Les frais vous sont donnés avant de payer.",
  },
  {
    id: "modifier-commande",
    category: "COMMANDE",
    question: "Puis-je modifier ma commande ?",
    answer:
      "Oui, tant que la fabrication n'a pas commencé. Écrivez-nous vite sur WhatsApp.",
  },
  {
    id: "erreur-bijou",
    category: "COMMANDE",
    question: "Il y a une erreur sur mon bijou, que faire ?",
    answer:
      "Envoyez-nous une photo dès réception. Si l'erreur vient de nous, nous la corrigeons gratuitement. Notre service après-vente est gratuit.",
  },
  {
    id: "echanger-bijou-grave",
    category: "GRAVURE",
    question: "Puis-je échanger un bijou gravé ?",
    answer:
      "Un bijou fabriqué à votre nom ne peut pas être revendu, il n'est donc pas repris, sauf erreur ou défaut de notre part.",
  },
  {
    id: "carte-cadeau",
    category: "COMMANDE",
    question: "Comment marche la carte cadeau ?",
    answer:
      "Vous choisissez un montant de 5 000 à 100 000 FCFA. La personne l'utilise dans les 6 mois, renouvelables.",
  },
];

export const PRODUCT_QUICK_FAQ: FaqItem[] = STORE_FAQ.filter((f) =>
  ["acier-solide", "et-le-dore", "comment-payer", "livraison-autres-villes"].includes(f.id)
);

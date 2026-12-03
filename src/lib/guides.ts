export interface EditorialGuide {
  slug: string;
  categoryLabel: string;
  title: string;
  seoTitle: string;
  excerpt: string;
  readingTime: string;
  publishedAt: string;
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  ctaLabel: string;
  ctaHref: string;
}

export const EDITORIAL_GUIDES: EditorialGuide[] = [
  {
    slug: "comment-mesurer-son-tour-de-doigt-bague-chevaliere",
    categoryLabel: "SAVOIR-FAIRE & MESURES",
    title: "Comment mesurer son tour de doigt pour une bague ou chevalière sur mesure",
    seoTitle:
      "Comment mesurer sa taille de bague ou chevalière (Guide Atelier) | Dollars Bijoux",
    excerpt:
      "Les 2 méthodes fiables recommandées par nos maîtres bijoutiers pour déterminer votre taille exacte (50 à 68) avant gravure en atelier.",
    readingTime: "3 min",
    publishedAt: "2026-01-15",
    sections: [
      {
        heading: "1. La méthode de la bague témoin (la plus précise)",
        paragraphs: [
          "Si vous possédez déjà une bague ou une alliance confortable portée au même doigt, mesurez son diamètre intérieur en millimètres à l'aide d'une règle graduée posée bien au centre de l'anneau (sans compter l'épaisseur du métal).",
          "Chaque demi-millimètre correspond à une taille française : un diamètre intérieur de 17,2 mm correspond à une Taille 54, 18,5 mm à une Taille 58, 19,7 mm à une Taille 62 et 20,4 mm à une Taille 64.",
        ],
        bullets: [
          "Taille 52 : diamètre intérieur 16,5 mm (circonférence 52 mm)",
          "Taille 56 : diamètre intérieur 17,8 mm (circonférence 56 mm)",
          "Taille 60 : diamètre intérieur 19,1 mm (circonférence 60 mm)",
          "Taille 64 : diamètre intérieur 20,4 mm (circonférence 64 mm)",
        ],
      },
      {
        heading: "2. La méthode du ruban ou fil non élastique",
        paragraphs: [
          "Enroulez une fine bandelette de papier autour de la base de votre doigt sans trop serrer : l'anneau doit pouvoir franchir l'articulation de la phalange aisément.",
          "Marquez le point de croisement au stylo fin, puis mesurez la longueur obtenue en millimètres. Une circonférence de 58 mm correspond directement à une Taille 58.",
        ],
      },
      {
        heading: "Précaution sous climat chaud et pour les chevalières larges",
        paragraphs: [
          "À Douala, Yaoundé ou Abidjan, les doigts gonflent légèrement en fin d'après-midi sous l'effet de la chaleur. Prenez toujours votre mesure en fin de journée.",
          "Pour une chevalière de corps de métier à plateau massif (anneau large de plus de 8 mm), nos ateliers conseillent de retenir une taille supérieure (+1 taille) par rapport à une alliance fine.",
        ],
      },
    ],
    ctaLabel: "Explorer nos bagues & chevalières personnalisables",
    ctaHref: "/catalogue",
  },
  {
    slug: "acier-316l-argent-925-ou-placage-or-18k-quel-metal-choisir",
    categoryLabel: "MÉTALLURGIE & ENTRETIEN",
    title: "Acier 316L, Argent 925 ou Placage Or 18K : quel métal choisir sous climat tropical ?",
    seoTitle:
      "Acier 316L chirurgical vs Argent 925 et Or 18K : guide d'achat bijoux | Dollars Bijoux",
    excerpt:
      "Humidité, transpiration, port quotidien : comparatif technique des alliages travaillés par DB Industrie pour garantir un éclat durable.",
    readingTime: "4 min",
    publishedAt: "2026-02-02",
    sections: [
      {
        heading: "L'Acier inoxydable 316L chirurgical : inaltérable au quotidien",
        paragraphs: [
          "Contrairement aux alliages fantaisie en laiton ou cuivre qui noircissent au contact de l'eau ou de l'acidité cutanée, l'acier 316L est hypoallergénique et insensible à l'oxydation.",
          "Associé à un traitement PVD Or 18K haute densité dans nos ateliers, il conserve son éclat doré même sous forte chaleur humide et offre une netteté remarquable à la gravure laser.",
        ],
      },
      {
        heading: "L'Argent Massif 925 millièmes : la tradition joaillière",
        paragraphs: [
          "L'Argent 925 séduit par son poids noble et sa patine authentique, particulièrement prisée sur les chevalières héraldiques d'avocats, de médecins, d'architectes et d'officiers.",
          "Il demande simplement un lustrage occasionnel à la chamoisine douce afin de préserver sa brillance miroir.",
        ],
      },
      {
        heading: "L'Or 18K sur commande : patrimoine et haute distinction",
        paragraphs: [
          "Pour une pièce de transmission familiale, une médaille protocolaire de jubilé d'entreprise ou une distinction officielle, DB Industrie réalise sur devis vos créations en Or 18 carats poinçonné avec certificat d'atelier.",
        ],
      },
    ],
    ctaLabel: "Découvrir toute la collection joaillière",
    ctaHref: "/catalogue",
  },
  {
    slug: "organiser-commande-chevalieres-insignes-promotion-ecole-ordre",
    categoryLabel: "CORPS DE MÉTIER & CORPORATE",
    title:
      "Comment organiser une commande de chevalières ou d'insignes pour une promotion ou un ordre",
    seoTitle:
      "Chevalières de promotion, pin's d'ordre et médailles corporate au Cameroun | DB Industrie",
    excerpt:
      "Méthodologie clé en main pour les délégués de promotion, barreaux, ordres médicaux et directions RH : prototype, lien de collecte des tailles et gravure nominative.",
    readingTime: "4 min",
    publishedAt: "2026-02-20",
    sections: [
      {
        heading: "Étape 1 : Valider le blason commun et le Bon à Graver",
        paragraphs: [
          "Toute série réussie démarre par l'harmonisation de l'emblème collectif (caducée médical, balance de Thémis, compas d'ingénieur, armoiries d'école ou logo institutionnel).",
          "Notre bureau d'études génère une maquette haute précision envoyée sur WhatsApp au délégué ou réalise un prototype physique témoin avant de lancer la série.",
        ],
      },
      {
        heading: "Étape 2 : Collecter les tailles et gravures sans erreur grâce au Lien Promotion",
        paragraphs: [
          "Plus besoin de compiler manuellement des dizaines de messages WhatsApp épars : dès l'ouverture d'un dossier Promotion chez Dollars Bijoux, vous recevez un lien dédié partageable.",
          "Chaque membre y sélectionne sa taille exacte à l'aide du guide intégré et saisit l'orthographe exacte de son nom, titre ou matricule, ou le délégué importe directement un tableau CSV/Excel.",
        ],
        bullets: [
          "Zéro erreur de retranscription sur les noms et grades",
          "Suivi en temps réel du nombre d'inscrits et des cotisations validées",
          "Tarif dégressif selon le volume total de la promotion ou de l'institution",
        ],
      },
      {
        heading: "Étape 3 : Fabrication en série et remise en écrins individuels",
        paragraphs: [
          "Chaque pièce est gravée individuellement, contrôlée et présentée dans son écrin numéroté au nom du récipiendaire pour une remise solennelle fluide lors de votre cérémonie.",
        ],
      },
    ],
    ctaLabel: "Ouvrir un dossier Corporate ou Promotion",
    ctaHref: "/corporate",
  },
];

export function getGuideBySlug(slug: string): EditorialGuide | undefined {
  return EDITORIAL_GUIDES.find((g) => g.slug === slug);
}

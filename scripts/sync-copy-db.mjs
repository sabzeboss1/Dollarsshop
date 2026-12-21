import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 1. Update 3 New Arrivals products
  await prisma.product.updateMany({
    where: { slug: "duo-coeur-aimante-velours" },
    data: {
      name: "Duo Cœur Aimanté",
      badge: "Coffret duo",
      shortDesc:
        "Deux cœurs qui s’attirent, un pour chacun. Présentés en coffret velours, prêts à offrir.",
      stockLabel: "En stock",
    },
  });
  await prisma.product.updateMany({
    where: { slug: "chevaliere-sceau-heraldique" },
    data: {
      name: "Chevalière Sceau Héraldique",
      badge: "Acier inoxydable",
      shortDesc:
        "Un plateau large à graver : initiales, blason familial ou symbole de votre choix.",
      stockLabel: "En stock",
    },
  });
  await prisma.product.updateMany({
    where: { slug: "gourmette-imperiale-doree" },
    data: {
      name: "Gourmette Impériale dorée",
      badge: "Nouveauté",
      shortDesc: "Une plaque à graver : un prénom, une date, un mot qui compte.",
      stockLabel: "En stock",
    },
  });

  // 2. Rename "chevillieres" -> "Chevalières" (preserving slug or updating cleanly) & sync all 12 categories
  const categoryUpdates = [
    {
      slug: "chaines",
      name: "Chaînes",
      description:
        "Votre prénom, celui de votre enfant ou un symbole qui vous ressemble, argenté ou doré.",
      sortOrder: 1,
      imageUrl: "/images/demo/cat-chaines.svg",
    },
    {
      slug: "gourmettes",
      name: "Gourmettes",
      description: "Une plaque, un prénom, une date. Pour homme, femme et enfant.",
      sortOrder: 2,
      imageUrl: "/images/demo/cat-gourmettes.svg",
    },
    {
      slug: "bagues",
      name: "Bagues",
      description: "Fines, larges ou gravées, à porter seules ou à superposer.",
      sortOrder: 3,
      imageUrl: "/images/demo/cat-bagues.svg",
    },
    {
      slug: "chevillieres",
      name: "Chevalières",
      description: "Initiales, blason ou emblème : une bague qui dit qui vous êtes.",
      sortOrder: 4,
      imageUrl: "/images/demo/cat-chevillieres.svg",
    },
    {
      slug: "boucles-d-oreilles",
      name: "Boucles d'oreilles",
      description: "Discrètes ou découpées à votre prénom, à assortir à votre chaîne.",
      sortOrder: 5,
      imageUrl: "/images/demo/cat-boucles.svg",
    },
    {
      slug: "chaines-de-reins",
      name: "Chaînes de reins",
      description: "Ajustées à votre taille, simples ou personnalisées.",
      sortOrder: 6,
      imageUrl: "/images/demo/cat-chaines-reins.svg",
    },
    {
      slug: "bagues-de-fiancailles",
      name: "Bagues de fiançailles",
      description: "Le bijou de la grande question. Nous vous aidons à trouver la bonne taille.",
      sortOrder: 7,
      imageUrl: "/images/demo/cat-fiancailles.svg",
    },
    {
      slug: "alliances-de-mariage",
      name: "Alliances de mariage",
      description: "En acier, en tungstène ou en or 18 carats, à vos prénoms et à votre date.",
      sortOrder: 8,
      imageUrl: "/images/demo/cat-alliances.svg",
    },
    {
      slug: "montres",
      name: "Montres",
      description: "Une montre à offrir pour une occasion qui compte.",
      sortOrder: 9,
      imageUrl: "/images/demo/cat-montres.svg",
    },
    {
      slug: "packs-complets",
      name: "Ensembles assortis",
      description: "Chaîne, gourmette, bague et boucles coordonnées, à offrir ou à s'offrir.",
      sortOrder: 10,
      imageUrl: "/images/demo/cat-packs.svg",
    },
    {
      slug: "medaillons-graves",
      name: "Médaillons gravés",
      description: "Rond, cœur, croix ou étoile : un vœu à garder sur soi.",
      sortOrder: 11,
      imageUrl: "/images/demo/cat-chaines.svg",
    },
    {
      slug: "cartes-cadeaux-db-card",
      name: "Cartes cadeaux DB-CARD",
      description: "De 5 000 à 100 000 FCFA. Vous offrez, la personne choisit.",
      sortOrder: 12,
      imageUrl: "/images/demo/cat-packs.svg",
    },
  ];

  for (const cat of categoryUpdates) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
      },
    });
  }

  // 3. Sync 4 Professions
  const professionUpdates = [
    {
      slug: "sante-medecine",
      name: "Santé & Médecine",
      badgeLabel: "Soigner",
      description:
        "Médecins, infirmiers, pharmaciens, sages-femmes. Le caducée ou votre spécialité, avec votre nom.",
    },
    {
      slug: "droit-justice",
      name: "Droit & Justice",
      badgeLabel: "Défendre",
      description:
        "Avocats, magistrats, notaires, huissiers. La balance, le glaive ou vos initiales.",
    },
    {
      slug: "ingenieurs-architectes",
      name: "Ingénieurs & Architectes",
      badgeLabel: "Bâtir",
      description:
        "Génie civil, mécanique, architecture, topographie. Compas, équerre ou engrenage.",
    },
    {
      slug: "forces-de-defense-armees",
      name: "Défense & Sécurité",
      badgeLabel: "Servir",
      description:
        "Militaires, gendarmes, policiers, vétérans. Nom, promotion ou devise sur votre chevalière.",
    },
  ];

  for (const prof of professionUpdates) {
    await prisma.profession.updateMany({
      where: { slug: prof.slug },
      data: {
        name: prof.name,
        badgeLabel: prof.badgeLabel,
        description: prof.description,
      },
    });
  }

  // 4. Sync 5 Corporate Categories
  const corporateUpdates = [
    {
      slug: "pins-insignes",
      name: "Pin's & insignes",
      description:
        "Votre logo à la boutonnière, pour vos équipes, vos anniversaires et vos événements.",
      minQty: 30,
    },
    {
      slug: "boutons-de-manchette",
      name: "Boutons de manchette",
      description: "Un cadeau sobre pour vos cadres et vos partenaires, gravé à votre logo.",
      minQty: 20,
    },
    {
      slug: "porte-cles-graves",
      name: "Porte-clés gravés",
      description:
        "Utile tous les jours, donc vu tous les jours. Gravure sur une ou deux faces.",
      minQty: 50,
    },
    {
      slug: "medailles-trophees",
      name: "Médailles & trophées",
      description: "Pour féliciter, remercier ou marquer une étape.",
      minQty: 15,
    },
    {
      slug: "coffrets-cadeaux",
      name: "Coffrets cadeaux",
      description:
        "Plusieurs pièces réunies, prêtes à remettre à vos invités et partenaires.",
      minQty: 15,
    },
  ];

  for (const corp of corporateUpdates) {
    await prisma.corporateCategory.updateMany({
      where: { slug: corp.slug },
      data: {
        name: corp.name,
        description: corp.description,
        minQty: corp.minQty,
      },
    });
  }

  // 5. Sync CorporateSample examples for each of the 5 gammes (paid samples)
  const corporateSamples = [
    {
      slug: "pins-insigne-institutionnel-or",
      title: "Pin's institutionnel doré à votre logo",
      categoryLabel: "Pin's & insignes",
      description:
        "Pin's de revers en acier inoxydable doré, découpe à la forme de votre logo avec attache papillon haute tenue. Livré en pochette individuelle.",
      imageUrl: "/images/demo/corp-pins.svg",
      samplePriceXaf: 15000,
      minSeriesQty: 30,
      productionDelayTxt: "7 à 10 jours",
      isDeductible: true,
      isPublished: true,
      sortOrder: 1,
    },
    {
      slug: "pins-argent-brosse-evenement",
      title: "Pin's argent brossé — Anniversaire & Événement",
      categoryLabel: "Pin's & insignes",
      description:
        "Insigne de boutonnière en acier 316L finition argent brossé, gravure laser haute précision. Idéal pour congrès, inaugurations et équipes.",
      imageUrl: "/images/demo/corp-pins.svg",
      samplePriceXaf: 12000,
      minSeriesQty: 30,
      productionDelayTxt: "5 à 8 jours",
      isDeductible: true,
      isPublished: true,
      sortOrder: 2,
    },
    {
      slug: "boutons-manchette-cadres-logo",
      title: "Boutons de manchette gravés au logo",
      categoryLabel: "Boutons de manchette",
      description:
        "Paire de boutons de manchette en acier 316L poli ou doré, gravés au logo de votre organisation et présentés en écrin velours.",
      imageUrl: "/images/demo/corp-manchettes.svg",
      samplePriceXaf: 18000,
      minSeriesQty: 20,
      productionDelayTxt: "7 à 12 jours",
      isDeductible: true,
      isPublished: true,
      sortOrder: 3,
    },
    {
      slug: "porte-cles-acier-recto-verso",
      title: "Porte-clés acier gravé recto/verso",
      categoryLabel: "Porte-clés gravés",
      description:
        "Porte-clés métallique robuste en acier inoxydable avec logo au recto et slogan ou coordonnées au verso.",
      imageUrl: "/images/demo/corp-porte-cles.svg",
      samplePriceXaf: 10000,
      minSeriesQty: 50,
      productionDelayTxt: "5 à 10 jours",
      isDeductible: true,
      isPublished: true,
      sortOrder: 4,
    },
    {
      slug: "medaille-distinction-ruban",
      title: "Médaille d'honneur & distinction sur mesure",
      categoryLabel: "Médailles & trophées",
      description:
        "Médaille gravée au laser pour récompenser l'ancienneté, les lauréats ou les partenaires institutionnels.",
      imageUrl: "/images/demo/corp-medailles.svg",
      samplePriceXaf: 20000,
      minSeriesQty: 15,
      productionDelayTxt: "10 à 14 jours",
      isDeductible: true,
      isPublished: true,
      sortOrder: 5,
    },
    {
      slug: "coffret-cadeau-direction",
      title: "Coffret cadeau protocole (Pin's + Porte-clés + Boutons)",
      categoryLabel: "Coffrets cadeaux",
      description:
        "Coffret rigide logotypé réunissant plusieurs pièces assorties à l'image de votre entreprise, prêt à offrir.",
      imageUrl: "/images/demo/corp-coffrets.svg",
      samplePriceXaf: 25000,
      minSeriesQty: 15,
      productionDelayTxt: "10 à 15 jours",
      isDeductible: true,
      isPublished: true,
      sortOrder: 6,
    },
  ];

  for (const s of corporateSamples) {
    await prisma.corporateSample.upsert({
      where: { slug: s.slug },
      update: {
        title: s.title,
        categoryLabel: s.categoryLabel,
        description: s.description,
        imageUrl: s.imageUrl,
        samplePriceXaf: s.samplePriceXaf,
        minSeriesQty: s.minSeriesQty,
        productionDelayTxt: s.productionDelayTxt,
        isDeductible: s.isDeductible,
        isPublished: s.isPublished,
        sortOrder: s.sortOrder,
      },
      create: s,
    });
  }

  // 6. Sync StoreSetting editorial coordinates, RCCM/NUI & 70% personalized deposit rule
  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {
      contactEmail: "direction@dollarsbijoux.com",
      contactPhone: "+237 694 57 76 71",
      atelierCity: "Yaoundé & Douala, Cameroun",
      rccmNumber: "RC/YAO/2023/B/1224",
      niuNumber: "M062318479255W",
      engravingDepositPercent: 70,
    },
    create: {
      id: "default",
      contactEmail: "direction@dollarsbijoux.com",
      contactPhone: "+237 694 57 76 71",
      atelierCity: "Yaoundé & Douala, Cameroun",
      rccmNumber: "RC/YAO/2023/B/1224",
      niuNumber: "M062318479255W",
      engravingDepositPercent: 70,
    },
  });

  console.log(
    "OK: All editorial copy synced to PostgreSQL (products, 12 categories, 4 professions, 5 corporate, store settings)."
  );
}

main()
  .catch((e) => {
    console.error("Sync failed:", e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

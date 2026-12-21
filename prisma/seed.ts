import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_PROD_SEED !== "true") {
    console.error("Seed bloqué en production (définissez ALLOW_PROD_SEED=true pour initialiser une base neuve).");
    process.exit(1);
  }
  console.log("Seeding Dollars Bijoux - DB Industrie database (create-if-missing mode)...");

  // 1. Default Admin User (never overwrite existing passwordHash!)
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "admin@dollarsbijoux.com";
  const adminPassword = process.env.ADMIN_DEFAULT_PASSWORD || "ChangeMe2026!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Administrateur DB Industrie",
      passwordHash,
      role: "ADMIN",
    },
  });

  // 1b. Default Store Settings (never overwrite existing settings!)
  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      brandName: "Dollars Bijoux - DB Industrie",
      logoUrl: "/images/logo.png",
      whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "237600000000",
      contactEmail: "contact@dollarsbijoux.com",
      contactPhone: "+237 6 00 00 00 00",
      atelierCity: "Douala, Cameroun",
      deliveryNote: "Expédition rapide et paiement à la livraison dans la sous-région.",
      freeShippingThresholdXaf: 40000,
      defaultDeliveryFeeXaf: 2500,
      velvetBoxFeeXaf: 3000,
      giftBoxFeeXaf: 4500,
    },
  });

  // 1c. Delivery Zones
  const zones = [
    { city: "Douala", feeXaf: 1500, estimatedDelay: "24h (livreur atelier)", sortOrder: 1 },
    { city: "Yaoundé", feeXaf: 2000, estimatedDelay: "24h - 48h", sortOrder: 2 },
    { city: "Bafoussam", feeXaf: 2500, estimatedDelay: "48h", sortOrder: 3 },
    { city: "Kribi", feeXaf: 2500, estimatedDelay: "24h - 48h", sortOrder: 4 },
    { city: "Garoua / Nord", feeXaf: 3500, estimatedDelay: "48h - 72h", sortOrder: 5 },
    { city: "Sous-région (CEMAC / UEMOA)", feeXaf: 5000, estimatedDelay: "3 - 5 jours", sortOrder: 6 },
  ];
  for (const z of zones) {
    await prisma.deliveryZone.upsert({
      where: { city: z.city },
      update: {},
      create: z,
    });
  }

  // 2. 12 Categories with official editorial copy
  const categoriesData = [
    {
      name: "Chaînes",
      slug: "chaines",
      description: "Votre prénom, celui de votre enfant ou un symbole qui vous ressemble, argenté ou doré.",
      imageUrl: "/images/demo/cat-chaines.svg",
      sortOrder: 1,
      seoTitle: "Chaînes Prénom & Acier 316L | Dollars Bijoux",
      seoDescription: "Votre prénom, celui de votre enfant ou un symbole qui vous ressemble, argenté ou doré.",
    },
    {
      name: "Gourmettes",
      slug: "gourmettes",
      description: "Une plaque, un prénom, une date. Pour homme, femme et enfant.",
      imageUrl: "/images/demo/cat-gourmettes.svg",
      sortOrder: 2,
      seoTitle: "Gourmettes Gravées Homme, Femme & Enfant | Dollars Bijoux",
      seoDescription: "Une plaque, un prénom, une date. Pour homme, femme et enfant.",
    },
    {
      name: "Bagues",
      slug: "bagues",
      description: "Fines, larges ou gravées, à porter seules ou à superposer.",
      imageUrl: "/images/demo/cat-bagues.svg",
      sortOrder: 3,
      seoTitle: "Bagues en Acier 316L & Or | Dollars Bijoux",
      seoDescription: "Fines, larges ou gravées, à porter seules ou à superposer.",
    },
    {
      name: "Chevalières",
      slug: "chevalieres",
      description: "Initiales, blason ou emblème : une bague qui dit qui vous êtes.",
      imageUrl: "/images/demo/cat-chevillieres.svg",
      sortOrder: 4,
      seoTitle: "Chevalières Gravées Initiales & Blason | Dollars Bijoux",
      seoDescription: "Initiales, blason ou emblème : une bague qui dit qui vous êtes.",
    },
    {
      name: "Boucles d'oreilles",
      slug: "boucles-d-oreilles",
      description: "Discrètes ou découpées à votre prénom, à assortir à votre chaîne.",
      imageUrl: "/images/demo/cat-boucles.svg",
      sortOrder: 5,
      seoTitle: "Boucles d'oreilles Prénom & Acier 316L | Dollars Bijoux",
      seoDescription: "Discrètes ou découpées à votre prénom, à assortir à votre chaîne.",
    },
    {
      name: "Chaînes de reins",
      slug: "chaines-de-reins",
      description: "Ajustées à votre taille, simples ou personnalisées.",
      imageUrl: "/images/demo/cat-chaines-reins.svg",
      sortOrder: 6,
      seoTitle: "Chaînes de reins personnalisées | Dollars Bijoux",
      seoDescription: "Ajustées à votre taille, simples ou personnalisées.",
    },
    {
      name: "Bagues de fiançailles",
      slug: "bagues-de-fiancailles",
      description: "Le bijou de la grande question. Nous vous aidons à trouver la bonne taille.",
      imageUrl: "/images/demo/cat-fiancailles.svg",
      sortOrder: 7,
      seoTitle: "Bagues de Fiançailles & Solitaires | Dollars Bijoux",
      seoDescription: "Le bijou de la grande question. Nous vous aidons à trouver la bonne taille.",
    },
    {
      name: "Alliances de mariage",
      slug: "alliances-de-mariage",
      description: "En acier, en tungstène ou en or 18 carats, à vos prénoms et à votre date.",
      imageUrl: "/images/demo/cat-alliances.svg",
      sortOrder: 8,
      seoTitle: "Alliances de Mariage Gravées | Dollars Bijoux",
      seoDescription: "En acier, en tungstène ou en or 18 carats, à vos prénoms et à votre date.",
    },
    {
      name: "Montres",
      slug: "montres",
      description: "Une montre à offrir pour une occasion qui compte.",
      imageUrl: "/images/demo/cat-montres.svg",
      sortOrder: 9,
      seoTitle: "Montres Acier & Coffrets Horlogerie | Dollars Bijoux",
      seoDescription: "Une montre à offrir pour une occasion qui compte.",
    },
    {
      name: "Ensembles assortis",
      slug: "packs-complets",
      description: "Chaîne, gourmette, bague et boucles coordonnées, à offrir ou à s'offrir.",
      imageUrl: "/images/demo/cat-packs.svg",
      sortOrder: 10,
      seoTitle: "Ensembles Assortis & Coffrets Cadeaux | Dollars Bijoux",
      seoDescription: "Chaîne, gourmette, bague et boucles coordonnées, à offrir ou à s'offrir.",
    },
    {
      name: "Médaillons gravés",
      slug: "medaillons-graves",
      description: "Rond, cœur, croix ou étoile : un vœu à garder sur soi.",
      imageUrl: "/images/demo/cat-chaines.svg",
      sortOrder: 11,
      seoTitle: "Médaillons Gravés Personnalisés | Dollars Bijoux",
      seoDescription: "Rond, cœur, croix ou étoile : un vœu à garder sur soi.",
    },
    {
      name: "Cartes cadeaux DB-CARD",
      slug: "cartes-cadeaux-db-card",
      description: "De 5 000 à 100 000 FCFA. Vous offrez, la personne choisit.",
      imageUrl: "/images/demo/cat-packs.svg",
      sortOrder: 12,
      seoTitle: "Cartes Cadeaux DB-CARD | Dollars Bijoux",
      seoDescription: "De 5 000 à 100 000 FCFA. Vous offrez, la personne choisit.",
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryMap[cat.slug] = created.id;
  }

  // 3. 4 Professions with official editorial copy
  const professionsData = [
    {
      name: "Santé & Médecine",
      slug: "sante-medecine",
      badgeLabel: "Soigner",
      description:
        "Médecins, infirmiers, pharmaciens, sages-femmes. Le caducée ou votre spécialité, avec votre nom.",
      imageUrl: "/images/demo/prof-sante.svg",
      sortOrder: 1,
      seoTitle: "Bijoux Médecins, Pharmaciens & Santé (Caducée) | Dollars Bijoux",
      seoDescription:
        "Médecins, infirmiers, pharmaciens, sages-femmes. Le caducée ou votre spécialité, avec votre nom.",
    },
    {
      name: "Droit & Justice",
      slug: "droit-justice",
      badgeLabel: "Défendre",
      description:
        "Avocats, magistrats, notaires, huissiers. La balance, le glaive ou vos initiales.",
      imageUrl: "/images/demo/prof-droit.svg",
      sortOrder: 2,
      seoTitle: "Bijoux Avocats, Magistrats & Notaires | Dollars Bijoux",
      seoDescription:
        "Avocats, magistrats, notaires, huissiers. La balance, le glaive ou vos initiales.",
    },
    {
      name: "Ingénieurs & Architectes",
      slug: "ingenieurs-architectes",
      badgeLabel: "Bâtir",
      description:
        "Génie civil, mécanique, architecture, topographie. Compas, équerre ou engrenage.",
      imageUrl: "/images/demo/prof-ingenieurs.svg",
      sortOrder: 3,
      seoTitle: "Bijoux Ingénieurs & Architectes | Dollars Bijoux",
      seoDescription:
        "Génie civil, mécanique, architecture, topographie. Compas, équerre ou engrenage.",
    },
    {
      name: "Défense & Sécurité",
      slug: "forces-de-defense-armees",
      badgeLabel: "Servir",
      description:
        "Militaires, gendarmes, policiers, vétérans. Nom, promotion ou devise sur votre chevalière.",
      imageUrl: "/images/demo/prof-armees.svg",
      sortOrder: 4,
      seoTitle: "Chevalières Défense & Sécurité | Dollars Bijoux",
      seoDescription:
        "Militaires, gendarmes, policiers, vétérans. Nom, promotion ou devise sur votre chevalière.",
    },
  ];

  const professionMap: Record<string, string> = {};
  for (const prof of professionsData) {
    const created = await prisma.profession.upsert({
      where: { slug: prof.slug },
      update: {},
      create: prof,
    });
    professionMap[prof.slug] = created.id;
  }

  // 4. 5 Corporate Categories with official editorial copy
  const corporateData = [
    {
      name: "Pin's & insignes",
      slug: "pins-insignes",
      description:
        "Votre logo à la boutonnière, pour vos équipes, vos anniversaires et vos événements.",
      minQty: 30,
      imageUrl: "/images/demo/corp-pins.svg",
      sortOrder: 1,
    },
    {
      name: "Boutons de manchette",
      slug: "boutons-de-manchette",
      description:
        "Un cadeau sobre pour vos cadres et vos partenaires, gravé à votre logo.",
      minQty: 20,
      imageUrl: "/images/demo/corp-manchettes.svg",
      sortOrder: 2,
    },
    {
      name: "Porte-clés gravés",
      slug: "porte-cles-graves",
      description:
        "Utile tous les jours, donc vu tous les jours. Gravure sur une ou deux faces.",
      minQty: 50,
      imageUrl: "/images/demo/corp-porte-cles.svg",
      sortOrder: 3,
    },
    {
      name: "Médailles & trophées",
      slug: "medailles-trophees",
      description: "Pour féliciter, remercier ou marquer une étape.",
      minQty: 15,
      imageUrl: "/images/demo/corp-medailles.svg",
      sortOrder: 4,
    },
    {
      name: "Coffrets cadeaux",
      slug: "coffrets-cadeaux",
      description:
        "Plusieurs pièces réunies, prêtes à remettre à vos invités et partenaires.",
      minQty: 15,
      imageUrl: "/images/demo/corp-coffrets.svg",
      sortOrder: 5,
    },
  ];

  for (const corp of corporateData) {
    await prisma.corporateCategory.upsert({
      where: { slug: corp.slug },
      update: {},
      create: corp,
    });
  }

  // 5. Demo Products (4 exact New Arrivals from code.html + 8 catalog & profession items)
  const productsData = [
    {
      name: "Gourmette Impériale dorée",
      slug: "gourmette-imperiale-doree",
      sku: "DB-GRM-001",
      badge: "Nouveauté",
      material: "Acier 316L doré or 18K",
      shortDesc: "Une plaque à graver : un prénom, une date, un mot qui compte.",
      description:
        "Façonnée en acier inoxydable 316L avec finition dorée haute tenue, la Gourmette Impériale Dorée allie présence affirmée et confort quotidien. Fermoir sécurisé et gravure laser personnalisée disponible dans notre atelier.",
      priceXaf: 18500,
      stockQty: 24,
      stockLabel: "En stock",
      isNew: true,
      isFeatured: true,
      isCustomizable: true,
      categorySlug: "gourmettes",
      professionSlug: null,
      image: "/images/demo/gourmette-imperiale.svg",
    },
    {
      name: "Chevalière Sceau Héraldique",
      slug: "chevaliere-sceau-heraldique",
      sku: "DB-BAG-002",
      badge: "Acier inoxydable",
      material: "Acier 316L massif",
      shortDesc: "Un plateau large à graver : initiales, blason familial ou symbole de votre choix.",
      description:
        "Usinée dans un bloc d'acier 316L inaltérable, la Chevalière Sceau Héraldique offre une gravure profonde aux contours nets. Idéale pour un port quotidien ou comme pièce de distinction personnalisable à vos initiales ou blason.",
      priceXaf: 12500,
      stockQty: 18,
      stockLabel: "En stock",
      isNew: true,
      isFeatured: true,
      isCustomizable: true,
      categorySlug: "bagues",
      professionSlug: null,
      image: "/images/demo/chevaliere-sceau.svg",
    },
    {
      name: "Duo Cœur Aimanté",
      slug: "duo-coeur-aimante-velours",
      sku: "DB-PCK-003",
      badge: "Coffret duo",
      material: "Acier 316L & Écrin velours",
      shortDesc: "Deux cœurs qui s’attirent, un pour chacun. Présentés en coffret velours, prêts à offrir.",
      description:
        "Pensé pour célébrer un lien unique, le Duo Cœur Aimanté rassemble deux créations assorties en acier 316L dans un écrin velours élégant. Gravure de prénoms ou date commémorative disponible en option.",
      priceXaf: 22000,
      stockQty: 14,
      stockLabel: "Coffret 2 pcs",
      isNew: true,
      isFeatured: true,
      isCustomizable: true,
      categorySlug: "packs-complets",
      professionSlug: null,
      image: "/images/demo/duo-coeur-velours.svg",
    },
    {
      name: "Chaîne Corde Tressée 18K",
      slug: "chaine-corde-tressee-18k",
      sku: "DB-CHN-004",
      badge: "OR 18K",
      material: "Acier 316L placage Or 18K",
      shortDesc: "Chaîne maille corde tressée haute brillance, inaltérable à l'eau et à la transpiration.",
      description:
        "La Chaîne Corde Tressée 18K se distingue par le relief lumineux de sa maille torsadée. Conçue sur une base d'acier 316L recouverte d'un placage or 18K durable, elle conserve son éclat sans noircir.",
      priceXaf: 16000,
      stockQty: 30,
      stockLabel: "Inaltérable",
      isNew: true,
      isFeatured: true,
      isCustomizable: true,
      categorySlug: "chaines",
      professionSlug: null,
      image: "/images/demo/chaine-corde-18k.svg",
    },
    {
      name: "Pendentif & Chevalière Caducée Médical",
      slug: "pendentif-chevaliere-caducee-medical",
      sku: "DB-MED-005",
      badge: "ORDRE MÉDICAL",
      material: "Acier 316L doré 18K",
      shortDesc: "Emblème du caducée gravé au laser micrométrique pour médecins, chirurgiens et pharmaciens.",
      description:
        "Créé spécialement pour les praticiens et jeunes diplômés de la santé, cet ensemble met à l'honneur le caducée avec une gravure de haute précision. Personnalisable avec votre nom, spécialité ou année de soutenance.",
      priceXaf: 24500,
      stockQty: 15,
      stockLabel: "En stock",
      isNew: false,
      isFeatured: true,
      isCustomizable: true,
      categorySlug: "bagues",
      professionSlug: "sante-medecine",
      image: "/images/demo/prof-sante.svg",
    },
    {
      name: "Boutons de Manchette Balance de Thémis",
      slug: "boutons-de-manchette-balance-themis",
      sku: "DB-DRT-006",
      badge: "BARREAU & NOTARIAT",
      material: "Acier 316L doré mat",
      shortDesc: "Paire de boutons de manchette gravés Balance de Thémis pour avocats, magistrats et notaires.",
      description:
        "Accessoire protocolaire d'une grande sobriété, nos boutons de manchette Balance de Thémis accompagnent la robe et le costume avec élégance. Livrés en écrin rigide, gravure d'initiales au revers possible.",
      priceXaf: 19500,
      stockQty: 20,
      stockLabel: "En stock",
      isNew: false,
      isFeatured: true,
      isCustomizable: true,
      categorySlug: "packs-complets",
      professionSlug: "droit-justice",
      image: "/images/demo/prof-droit.svg",
    },
    {
      name: "Médaillon Compas & Équerre Ingénieur",
      slug: "medaillon-compas-equerre-ingenieur",
      sku: "DB-ING-007",
      badge: "GÉNIE & CONCEPTION",
      material: "Acier 316L argent brossé",
      shortDesc: "Pendentif géométrique gravé compas et équerre sur chaîne fine en acier 316L.",
      description:
        "Pensé pour les ingénieurs, architectes et géomètres, ce médaillon en acier brossé célèbre la rigueur et la précision technique. Gravure au dos possible (nom, école ou numéro d'ordre).",
      priceXaf: 15000,
      stockQty: 22,
      stockLabel: "En stock",
      isNew: false,
      isFeatured: false,
      isCustomizable: true,
      categorySlug: "chaines",
      professionSlug: "ingenieurs-architectes",
      image: "/images/demo/prof-ingenieurs.svg",
    },
    {
      name: "Chevalière Promotion Officiers Honneur",
      slug: "chevaliere-promotion-officiers-honneur",
      sku: "DB-DEF-008",
      badge: "HONNEUR & PRESTIGE",
      material: "Acier 316L doré vieilli",
      shortDesc: "Chevalière d'honneur gravée pour officiers, promotions militaires et corps constitués.",
      description:
        "Réalisée en acier 316L haute résistance avec finition or patiné, cette chevalière accueille l'insigne de votre corps ou de votre promotion ainsi que la gravure intérieure individuelle. Tarif dégressif dès 10 pièces.",
      priceXaf: 26000,
      stockQty: 12,
      stockLabel: "En stock",
      isNew: false,
      isFeatured: true,
      isCustomizable: true,
      categorySlug: "bagues",
      professionSlug: "forces-de-defense-armees",
      image: "/images/demo/prof-armees.svg",
    },
    {
      name: "Alliances Duo Éternité Or & Acier",
      slug: "alliances-duo-eternite-or-acier",
      sku: "DB-ALL-009",
      badge: "MARIAGE",
      material: "Acier 316L & Placage Or 18K",
      shortDesc: "Paire d'alliances confort intérieur bombé avec gravure prénoms et date incluse.",
      description:
        "Un duo d'alliances sobres et intemporelles, résistantes aux rayures du quotidien. Précisez vos tailles et votre texte de gravure intérieure lors de la commande.",
      priceXaf: 28000,
      stockQty: 16,
      stockLabel: "En stock",
      isNew: false,
      isFeatured: false,
      isCustomizable: true,
      categorySlug: "alliances-de-mariage",
      professionSlug: null,
      image: "/images/demo/alliance-eternelle.svg",
    },
    {
      name: "Bague Solitaire Royale Éclat",
      slug: "bague-solitaire-royale-eclat",
      sku: "DB-FIA-010",
      badge: "FIANÇAILLES",
      material: "Acier 316L doré & Oxyde de zirconium",
      shortDesc: "Solitaire taille brillant serti 4 griffes, livré dans un écrin de présentation.",
      description:
        "Une ligne pure qui concentre toute la lumière sur la pierre centrale. La Bague Solitaire Royale est conçue pour traverser les années sans ternir.",
      priceXaf: 21000,
      stockQty: 10,
      stockLabel: "En stock",
      isNew: false,
      isFeatured: false,
      isCustomizable: true,
      categorySlug: "bagues-de-fiancailles",
      professionSlug: null,
      image: "/images/demo/solitaire-royale.svg",
    },
    {
      name: "Montre Atelier Chrono Acier & Or",
      slug: "montre-atelier-chrono-acier-or",
      sku: "DB-MTR-011",
      badge: "HORLOGERIE",
      material: "Boîtier Acier 316L",
      shortDesc: "Montre habillée cadran sobre, bracelet acier et gravure personnalisée possible au dos.",
      description:
        "Dessinée dans un esprit minimaliste et rigoureux, la Montre Atelier Chrono accompagne aussi bien vos rendez-vous professionnels que vos cérémonies. Fond de boîte gravable sur demande.",
      priceXaf: 45000,
      stockQty: 8,
      stockLabel: "En stock",
      isNew: false,
      isFeatured: false,
      isCustomizable: true,
      categorySlug: "montres",
      professionSlug: null,
      image: "/images/demo/montre-atelier.svg",
    },
    {
      name: "Boucles d'Oreilles Éclat Doré 316L",
      slug: "boucles-oreilles-eclat-dore-316l",
      sku: "DB-BCL-012",
      badge: "ACIER 316L",
      material: "Acier 316L hypoallergénique",
      shortDesc: "Boucles pendantes légères à finition miroir, adaptées aux peaux sensibles.",
      description:
        "Légères et lumineuses, ces boucles d'oreilles en acier chirurgical 316L ne provoquent aucune irritation et résistent parfaitement à l'humidité.",
      priceXaf: 9500,
      stockQty: 26,
      stockLabel: "En stock",
      isNew: false,
      isFeatured: false,
      isCustomizable: true,
      categorySlug: "boucles-d-oreilles",
      professionSlug: null,
      image: "/images/demo/boucles-perle.svg",
    },
  ];

  for (const item of productsData) {
    const categoryId = categoryMap[item.categorySlug];
    const professionId = item.professionSlug ? professionMap[item.professionSlug] : null;

    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        name: item.name,
        slug: item.slug,
        sku: item.sku,
        badge: item.badge,
        material: item.material,
        shortDesc: item.shortDesc,
        description: item.description,
        priceXaf: item.priceXaf,
        stockQty: item.stockQty,
        stockLabel: item.stockLabel,
        isNew: item.isNew,
        isFeatured: item.isFeatured,
        isCustomizable: item.isCustomizable,
        isPublished: true,
        categoryId,
        professionId,
        seoTitle: `${item.name} — ${item.priceXaf.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} FCFA | Dollars Bijoux`,
        seoDescription: item.shortDesc,
        images: {
          create: [
            {
              url: item.image,
              alt: `${item.name} - ${item.material} - Dollars Bijoux`,
              sortOrder: 0,
            },
          ],
        },
      },
    });
  }

  // 6. Initial Approved Verified Reviews for SEO AggregateRating
  const existingReviews = await prisma.review.count();
  if (existingReviews === 0) {
    const gourmette = await prisma.product.findUnique({ where: { slug: "gourmette-imperiale-doree" } });
    const chevaliere = await prisma.product.findUnique({ where: { slug: "chevaliere-sceau-heraldique" } });
    if (gourmette) {
      await prisma.review.createMany({
        data: [
          {
            productId: gourmette.id,
            authorName: "Marc-Antoine E.",
            authorCity: "Douala",
            rating: 5,
            comment: "Finition impeccable, le poids en acier 316L inspire confiance et la gravure est très nette.",
            isApproved: true,
          },
          {
            productId: gourmette.id,
            authorName: "Clarisse N.",
            authorCity: "Yaoundé",
            rating: 5,
            comment: "Offerte en cadeau avec l'écrin velours, livraison rapide en paiement à la réception.",
            isApproved: true,
          },
        ],
      });
    }
    if (chevaliere) {
      await prisma.review.create({
        data: {
          productId: chevaliere.id,
          authorName: "Capitaine S. Mbarga",
          authorCity: "Yaoundé",
          rating: 5,
          comment: "Chevalière sobre et précise, la gravure héraldique correspond exactement à notre commande.",
          isApproved: true,
        },
      });
    }
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

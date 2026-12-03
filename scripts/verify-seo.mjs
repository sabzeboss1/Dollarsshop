const BASE = process.env.VERIFY_URL || "http://localhost:3000";

async function check(path, expectedSnippets = []) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  const text = await res.text();
  if (res.status !== 200) {
    throw new Error(`${path} returned HTTP ${res.status}`);
  }
  for (const snippet of expectedSnippets) {
    if (!text.includes(snippet)) {
      throw new Error(`${path} missing expected snippet: ${snippet}`);
    }
  }
  console.log(`OK ${res.status} ${path} (${text.length} bytes)`);
}

async function main() {
  await check("/", ["Dollars Bijoux - DB industrie", "application/ld+json", "JewelryStore"]);
  await check("/catalogue", ["Catalogue", "Gourmette Impériale Dorée"]);
  await check("/categories/bagues", ["Bagues", "BreadcrumbList"]);
  await check("/metiers/sante-medecine", ["Santé", "Configurer votre dossier de distinction"]);

  // B2C product
  await check("/bijoux/gourmette-imperiale-doree", [
    "Gourmette Impériale Dorée",
    "Personnalisez votre produit",
    "Étape 1 – Essentiels",
    "Guide des tailles",
    "\"@type\":\"Product\"",
    "\"@type\":\"AggregateRating\"",
    "\"priceCurrency\":\"XAF\"",
    "\"price\":18500",
    "InStock",
  ]);

  // B2C Ring (Chevalière Sceau Héraldique — pure B2C direct order, zero B2B Corporate mixing)
  await check("/bijoux/chevaliere-sceau-heraldique", [
    "Chevalière Sceau Héraldique",
    "Ajouter au panier",
    "Commander maintenant",
    "\"@type\":\"Product\"",
    "\"price\":12500",
  ]);

  // Dedicated Profession product (AggregateOffer + "À partir de")
  await check("/bijoux/chevaliere-promotion-officiers-honneur", [
    "Chevalière Promotion Officiers Honneur",
    "À partir de",
    "Configurer votre dossier de distinction",
    "Bon à Graver",
    "\"@type\":\"Product\"",
    "\"@type\":\"AggregateOffer\"",
    "\"lowPrice\":",
  ]);

  // Corporate B2B multi-range + RDV
  await check("/corporate", [
    "Espace Corporate",
    "Étape 1 – Brief Multi-gammes",
    "RDV avec échantillons au siège",
  ]);

  // Editorial Guides & Article JSON-LD
  await check("/guides", [
    "Guides &amp; Conseils",
    "Comment mesurer son tour de doigt",
  ]);
  await check("/guides/comment-mesurer-son-tour-de-doigt-bague-chevaliere", [
    "\"@type\":\"Article\"",
    "Taille 58",
  ]);

  // Google Merchant Center XML Feed
  await check("/feeds/google-merchant.xml", [
    "<rss version=\"2.0\" xmlns:g=\"http://base.google.com/ns/1.0\">",
    "<g:price>",
    "XAF</g:price>",
    "<g:identifier_exists>no</g:identifier_exists>",
  ]);

  await check("/suivi", ["Suivre ma commande ou mon échantillon"]);
  await check("/api/store-config", ["Douala", "freeShippingThresholdXaf"]);
  await check("/admin/login", ["Accès Administration"]);

  await check("/sitemap.xml", [
    "/bijoux/gourmette-imperiale-doree",
    "/bijoux/chevaliere-sceau-heraldique",
    "/categories/bagues",
    "/metiers/sante-medecine",
    "/guides",
    "/guides/comment-mesurer-son-tour-de-doigt-bague-chevaliere",
    "/suivi",
  ]);

  await check("/robots.txt", ["Disallow: /admin", "Sitemap:"]);
  console.log("ALL KILLER STORE FLOWS (B2C, METIERS, CORPORATE, MERCHANT XML, GUIDES & SEO) PASSED!");
}

main().catch((err) => {
  console.error("VERIFY FAILED:", err.message);
  process.exit(1);
});

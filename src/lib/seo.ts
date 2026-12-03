import { getSiteUrl } from "./utils";

export const SITE_NAME = "Dollars Bijoux - DB Industrie";
export const SITE_TAGLINE = "Haute Joaillerie, Acier 316L & Manufacture Corporate";
export const SITE_DESCRIPTION =
  "Joaillerie contemporaine en acier 316L, orfèvrerie personnalisée, bijoux par corps de métier et manufacture corporate DB Industrie. Livraison rapide avec paiement à la livraison.";

export interface ProductJsonLdInput {
  name: string;
  slug: string;
  sku: string;
  description: string;
  material: string;
  priceXaf: number;
  stockQty: number;
  categoryName: string;
  isProfessionProduct?: boolean;
  highPriceXaf?: number;
  images: { url: string; alt: string }[];
  reviews?: { authorName: string; rating: number; comment: string; createdAt: Date }[];
}

export function buildOrganizationJsonLd(opts?: {
  phone?: string;
  email?: string;
  city?: string;
}) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "JewelryStore",
    name: SITE_NAME,
    url: baseUrl,
    logo: `${baseUrl}/images/logo.png`,
    image: `${baseUrl}/images/logo.png`,
    description: SITE_DESCRIPTION,
    telephone: opts?.phone || "+237 6 00 00 00 00",
    email: opts?.email || "contact@dollarsbijoux.com",
    priceRange: "XAF",
    currenciesAccepted: "XAF",
    paymentAccepted: "Cash, Mobile Money, Virement bancaire",
    address: {
      "@type": "PostalAddress",
      addressLocality: opts?.city || "Douala",
      addressCountry: "CM",
    },
  };
}

export function buildProductJsonLd(product: ProductJsonLdInput) {
  const baseUrl = getSiteUrl();
  const productUrl = `${baseUrl}/bijoux/${product.slug}`;
  const imageUrls = product.images.map((img) =>
    img.url.startsWith("http") ? img.url : `${baseUrl}${img.url}`
  );

  const reviews = product.reviews || [];
  const avgRating =
    reviews.length > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : null;

  const availability =
    product.stockQty > 0
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock";

  const offers = product.isProfessionProduct
    ? {
        "@type": "AggregateOffer",
        url: productUrl,
        priceCurrency: "XAF",
        lowPrice: product.priceXaf,
        highPrice: product.highPriceXaf || Math.round(product.priceXaf * 2.5),
        offerCount: 4,
        availability,
        seller: {
          "@type": "Organization",
          name: SITE_NAME,
        },
      }
    : {
        "@type": "Offer",
        url: productUrl,
        priceCurrency: "XAF",
        price: product.priceXaf,
        availability,
        itemCondition: "https://schema.org/NewCondition",
        seller: {
          "@type": "Organization",
          name: SITE_NAME,
        },
      };

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    image: imageUrls.length > 0 ? imageUrls : [`${baseUrl}/images/logo.png`],
    material: product.material,
    category: product.categoryName,
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    ...(avgRating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating,
            reviewCount: reviews.length,
            bestRating: 5,
            worstRating: 1,
          },
          review: reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.authorName },
            datePublished: r.createdAt.toISOString().split("T")[0],
            reviewBody: r.comment,
            reviewRating: {
              "@type": "Rating",
              ratingValue: r.rating,
              bestRating: 5,
              worstRating: 1,
            },
          })),
        }
      : {}),
    offers,
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path}`,
    })),
  };
}

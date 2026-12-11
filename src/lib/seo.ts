import { getSiteUrl } from "./utils";

export const SITE_NAME = "Dollars Bijoux - DB Industrie";
export const SITE_TAGLINE = "Haute Joaillerie, Acier 316L & Manufacture Corporate";
export const SITE_DESCRIPTION =
  "Joaillerie contemporaine en acier 316L, orfèvrerie personnalisée, bijoux par corps de métier et manufacture corporate DB Industrie. Commande directe, paiement Mobile Money et livraison rapide.";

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
  handlingMinDays?: number;
  handlingMaxDays?: number;
  transitMinDays?: number;
  transitMaxDays?: number;
  shippingFeeXaf?: number;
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
    telephone: opts?.phone || "+237 694 577 671",
    email: opts?.email || "contact@dollarsbijoux.com",
    priceRange: "XAF",
    currenciesAccepted: "XAF",
    paymentAccepted: "Orange Money, MTN Mobile Money, Cash, Virement bancaire",
    openingHours: ["Mo-Fr 09:00-17:00", "Sa 09:00-16:00"],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Akwa, carrefour équipement (Prêt à porter BELLE ET RONDE), 3ème étage",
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

  const shippingDetails = {
    "@type": "OfferShippingDetails",
    shippingRate: {
      "@type": "MonetaryAmount",
      value: product.shippingFeeXaf ?? 2000,
      currency: "XAF",
    },
    shippingDestination: {
      "@type": "DefinedRegion",
      addressCountry: "CM",
    },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: product.handlingMinDays ?? 0,
        maxValue: product.handlingMaxDays ?? 2,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: product.transitMinDays ?? 1,
        maxValue: product.transitMaxDays ?? 2,
        unitCode: "DAY",
      },
    },
  };

  const hasMerchantReturnPolicy = {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "CM",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: 7,
    returnMethod: "https://schema.org/ReturnInStore",
    returnFees: "https://schema.org/FreeReturn",
  };

  const offers = product.isProfessionProduct
    ? {
        "@type": "AggregateOffer",
        url: productUrl,
        priceCurrency: "XAF",
        lowPrice: product.priceXaf,
        highPrice: product.highPriceXaf || Math.round(product.priceXaf * 2.5),
        offerCount: 4,
        availability,
        shippingDetails,
        hasMerchantReturnPolicy,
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
        shippingDetails,
        hasMerchantReturnPolicy,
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

export function buildFaqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildVideoObjectJsonLd(video: {
  name: string;
  description: string;
  contentUrl: string;
  thumbnailUrl?: string | null;
  durationSec?: number | null;
  uploadDate?: string;
}) {
  const baseUrl = getSiteUrl();
  const thumb = video.thumbnailUrl
    ? video.thumbnailUrl.startsWith("http")
      ? video.thumbnailUrl
      : `${baseUrl}${video.thumbnailUrl}`
    : `${baseUrl}/images/logo.png`;
  const dur = Math.max(5, video.durationSec || 45);
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.name,
    description: video.description,
    thumbnailUrl: [thumb],
    uploadDate: video.uploadDate || "2026-01-15",
    duration: `PT${dur}S`,
    contentUrl: video.contentUrl,
    embedUrl: video.contentUrl,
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

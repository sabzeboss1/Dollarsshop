type GtagFn = (command: string, eventName: string, params?: Record<string, unknown>) => void;
type FbqFn = (command: string, eventName: string, params?: Record<string, unknown>) => void;

function getTrackingGlobals(): { gtag?: GtagFn; fbq?: FbqFn } {
  if (typeof window === "undefined") return {};
  const w = window as unknown as { gtag?: GtagFn; fbq?: FbqFn };
  return { gtag: w.gtag, fbq: w.fbq };
}

export function trackViewItem(params: {
  id: string;
  name: string;
  category?: string;
  priceXaf: number;
}) {
  const { gtag, fbq } = getTrackingGlobals();
  try {
    gtag?.("event", "view_item", {
      currency: "XAF",
      value: params.priceXaf,
      items: [
        {
          item_id: params.id,
          item_name: params.name,
          item_category: params.category || "Bijouterie",
          price: params.priceXaf,
        },
      ],
    });
    fbq?.("track", "ViewContent", {
      content_ids: [params.id],
      content_name: params.name,
      content_type: "product",
      value: params.priceXaf,
      currency: "XAF",
    });
  } catch {
    // non-blocking
  }
}

export function trackAddToCart(params: {
  id: string;
  name: string;
  priceXaf: number;
  quantity: number;
}) {
  const { gtag, fbq } = getTrackingGlobals();
  const total = params.priceXaf * params.quantity;
  try {
    gtag?.("event", "add_to_cart", {
      currency: "XAF",
      value: total,
      items: [
        {
          item_id: params.id,
          item_name: params.name,
          price: params.priceXaf,
          quantity: params.quantity,
        },
      ],
    });
    fbq?.("track", "AddToCart", {
      content_ids: [params.id],
      content_name: params.name,
      content_type: "product",
      value: total,
      currency: "XAF",
    });
  } catch {
    // non-blocking
  }
}

export function trackPurchase(params: {
  reference: string;
  totalXaf: number;
  items: { productName: string; quantity: number; unitPriceXaf: number }[];
}) {
  const { gtag, fbq } = getTrackingGlobals();
  try {
    gtag?.("event", "purchase", {
      transaction_id: params.reference,
      currency: "XAF",
      value: params.totalXaf,
      items: params.items.map((it) => ({
        item_name: it.productName,
        price: it.unitPriceXaf,
        quantity: it.quantity,
      })),
    });
    fbq?.("track", "Purchase", {
      value: params.totalXaf,
      currency: "XAF",
      num_items: params.items.reduce((s, i) => s + i.quantity, 0),
    });
  } catch {
    // non-blocking
  }
}

export function trackLead(params: {
  leadType: "METIER" | "CORPORATE";
  reference: string;
  valueXaf?: number;
}) {
  const { gtag, fbq } = getTrackingGlobals();
  try {
    gtag?.("event", "generate_lead", {
      currency: "XAF",
      value: params.valueXaf || 0,
      lead_type: params.leadType,
      reference: params.reference,
    });
    fbq?.("track", "Lead", {
      content_name: `${params.leadType}_${params.reference}`,
      value: params.valueXaf || 0,
      currency: "XAF",
    });
  } catch {
    // non-blocking
  }
}

import { prisma } from "@/lib/prisma";

export type ReportPeriodKey = "7j" | "30j" | "90j" | "12m" | "all" | "custom";

export interface ReportDateRange {
  period: ReportPeriodKey;
  from: Date | null;
  to: Date;
  label: string;
}

export interface TimelineBucket {
  key: string;
  label: string;
  b2cXaf: number;
  metiersXaf: number;
  corporateXaf: number;
  totalXaf: number;
  ordersCount: number;
}

export interface BreakdownSlice {
  label: string;
  key: string;
  value: number;
  count: number;
  color: string;
}

export interface TopProductRow {
  productId: string;
  name: string;
  sku: string;
  unitsSold: number;
  revenueXaf: number;
  stockQty: number;
  waitingAlerts: number;
}

export interface CityStatRow {
  city: string;
  ordersCount: number;
  revenueXaf: number;
  deliveryFeesXaf: number;
}

export interface CourierStatRow {
  courierName: string;
  deliveredCount: number;
  returnedCount: number;
  inTransitCount: number;
  heldCashXaf: number;
  remittedCashXaf: number;
}

export interface ExecutiveReportData {
  range: {
    period: ReportPeriodKey;
    fromIso: string | null;
    toIso: string;
    label: string;
  };
  kpis: {
    totalRevenueXaf: number;
    b2cRevenueXaf: number;
    metiersRevenueXaf: number;
    corporateRevenueXaf: number;
    cashInVaultXaf: number;
    courierHeldXaf: number;
    pendingReceivableXaf: number;
    totalOrdersCount: number;
    avgBasketXaf: number;
    deliverySuccessRate: number;
    webAutonomyRate: number;
    pendingPaymentsCount: number;
    pendingSmsCount: number;
  };
  timeline: TimelineBucket[];
  channels: BreakdownSlice[];
  paymentMix: BreakdownSlice[];
  topProducts: TopProductRow[];
  topCities: CityStatRow[];
  couriers: CourierStatRow[];
}

export function resolveDateRange(
  periodParam?: string | null,
  fromParam?: string | null,
  toParam?: string | null
): ReportDateRange {
  const now = new Date();
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  if (fromParam || toParam) {
    const from = fromParam ? new Date(`${fromParam}T00:00:00`) : null;
    const to = toParam ? new Date(`${toParam}T23:59:59.999`) : endOfToday;
    const validFrom = from && !Number.isNaN(from.getTime()) ? from : null;
    const validTo = !Number.isNaN(to.getTime()) ? to : endOfToday;
    return {
      period: "custom",
      from: validFrom,
      to: validTo,
      label: `Du ${validFrom ? validFrom.toLocaleDateString("fr-FR") : "début"} au ${validTo.toLocaleDateString("fr-FR")}`,
    };
  }

  const p = (periodParam || "30j") as ReportPeriodKey;
  if (p === "all") {
    return { period: "all", from: null, to: endOfToday, label: "Depuis le début" };
  }

  const from = new Date(now);
  from.setHours(0, 0, 0, 0);
  if (p === "7j") {
    from.setDate(from.getDate() - 6);
    return { period: "7j", from, to: endOfToday, label: "7 derniers jours" };
  }
  if (p === "90j") {
    from.setDate(from.getDate() - 89);
    return { period: "90j", from, to: endOfToday, label: "90 derniers jours" };
  }
  if (p === "12m") {
    from.setMonth(from.getMonth() - 11);
    from.setDate(1);
    return { period: "12m", from, to: endOfToday, label: "12 derniers mois" };
  }

  // Default 30j
  from.setDate(from.getDate() - 29);
  return { period: "30j", from, to: endOfToday, label: "30 derniers jours" };
}

const CHANNEL_COLORS: Record<string, { label: string; color: string }> = {
  SITE_WEB: { label: "Site Web (Autonome)", color: "#c59a3f" },
  WHATSAPP: { label: "WhatsApp", color: "#141414" },
  BOUTIQUE: { label: "Boutique physique", color: "#525252" },
  INSTAGRAM: { label: "Instagram / Réseaux", color: "#a3a3a3" },
  TELEPHONE: { label: "Téléphone", color: "#d4d4d4" },
};

const PAYMENT_COLORS: Record<string, { label: string; color: string }> = {
  MOBILE_MONEY: { label: "Orange Money / MTN MoMo", color: "#c59a3f" },
  CASH_ON_DELIVERY: { label: "Paiement à la livraison", color: "#141414" },
  ESPECES_BOUTIQUE: { label: "Espèces boutique", color: "#525252" },
  VIREMENT: { label: "Virement bancaire", color: "#059669" },
};

export async function generateExecutiveReport(
  range: ReportDateRange
): Promise<ExecutiveReportData> {
  const dateFilter = range.from
    ? { gte: range.from, lte: range.to }
    : { lte: range.to };

  const [
    orders,
    profOrders,
    quotes,
    products,
    stockAlerts,
    pendingPaymentsCount,
    pendingSmsCount,
  ] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: dateFilter },
      orderBy: { createdAt: "asc" },
      include: { items: true },
    }),
    prisma.professionOrder.findMany({
      where: { createdAt: dateFilter },
      orderBy: { createdAt: "asc" },
    }),
    prisma.quoteRequest.findMany({
      where: { createdAt: dateFilter },
      orderBy: { createdAt: "asc" },
    }),
    prisma.product.findMany({
      select: { id: true, name: true, sku: true, stockQty: true },
    }),
    prisma.stockAlert.findMany({
      where: { notifiedAt: null },
      select: { productId: true },
    }),
    prisma.payment.count({ where: { status: "EN_VERIFICATION" } }),
    prisma.smsMessage.count({ where: { status: "EN_ATTENTE" } }),
  ]);

  const activeOrders = orders.filter((o) => o.status !== "ANNULE" && o.status !== "RETOURNE");
  const deliveredOrders = orders.filter((o) => o.status === "LIVRE");
  const failedOrders = orders.filter((o) => o.status === "ANNULE" || o.status === "RETOURNE");

  const b2cRevenueXaf = activeOrders.reduce((s, o) => s + o.totalXaf, 0);

  const validProfOrders = profOrders.filter((m) => m.status !== "ANNULE");
  const metiersRevenueXaf = validProfOrders.reduce(
    (s, m) => s + (m.agreedTotalXaf > 0 ? m.agreedTotalXaf : m.basePriceXaf * m.quantity),
    0
  );

  const validQuotes = quotes.filter((q) => q.status === "VALIDE" || q.depositPaidXaf > 0);
  const corporateRevenueXaf = validQuotes.reduce(
    (s, q) => s + (q.quotedTotalXaf > 0 ? q.quotedTotalXaf : q.depositPaidXaf),
    0
  );

  const totalRevenueXaf = b2cRevenueXaf + metiersRevenueXaf + corporateRevenueXaf;

  const cashInVaultXaf =
    orders
      .filter((o) => o.paymentStatus === "VERSE_CAISSE" || o.paymentStatus === "ACOMPTE_RECU")
      .reduce((s, o) => s + (o.amountPaidXaf > 0 ? o.amountPaidXaf : o.totalXaf), 0) +
    profOrders.reduce((s, m) => s + m.depositPaidXaf, 0) +
    quotes.reduce((s, q) => s + q.depositPaidXaf, 0);

  const courierHeldXaf = orders
    .filter((o) => o.paymentStatus === "ENCAISSE_LIVREUR")
    .reduce((s, o) => s + (o.amountPaidXaf > 0 ? o.amountPaidXaf : o.totalXaf), 0);

  const pendingReceivableXaf = Math.max(0, totalRevenueXaf - cashInVaultXaf - courierHeldXaf);

  const avgBasketXaf =
    activeOrders.length > 0 ? Math.round(b2cRevenueXaf / activeOrders.length) : 0;

  const closedOrdersCount = deliveredOrders.length + failedOrders.length;
  const deliverySuccessRate =
    closedOrdersCount > 0 ? Math.round((deliveredOrders.length / closedOrdersCount) * 100) : 100;

  const webOrdersCount = orders.filter((o) => o.source === "SITE_WEB").length;
  const webAutonomyRate =
    orders.length > 0 ? Math.round((webOrdersCount / orders.length) * 100) : 100;

  // Build Timeline Buckets (monthly for 12m/all, daily for 7j/30j/90j/custom <= 45d)
  const useMonthly =
    range.period === "12m" ||
    range.period === "all" ||
    (range.from !== null && range.to.getTime() - range.from.getTime() > 45 * 86400 * 1000);

  const bucketMap = new Map<string, TimelineBucket>();
  const formatBucket = (d: Date) => {
    if (useMonthly) {
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" });
      return { key, label };
    }
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
    return { key, label };
  };

  // Pre-seed empty buckets for crisp continuous charts on 7j / 30j / 12m
  if (range.from && !useMonthly && range.period !== "90j") {
    const cursor = new Date(range.from);
    while (cursor <= range.to) {
      const { key, label } = formatBucket(cursor);
      bucketMap.set(key, {
        key,
        label,
        b2cXaf: 0,
        metiersXaf: 0,
        corporateXaf: 0,
        totalXaf: 0,
        ordersCount: 0,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
  } else if (range.period === "12m" && range.from) {
    const cursor = new Date(range.from);
    for (let i = 0; i < 12; i++) {
      const { key, label } = formatBucket(cursor);
      bucketMap.set(key, {
        key,
        label,
        b2cXaf: 0,
        metiersXaf: 0,
        corporateXaf: 0,
        totalXaf: 0,
        ordersCount: 0,
      });
      cursor.setMonth(cursor.getMonth() + 1);
    }
  }

  const ensureBucket = (d: Date) => {
    const { key, label } = formatBucket(d);
    let b = bucketMap.get(key);
    if (!b) {
      b = { key, label, b2cXaf: 0, metiersXaf: 0, corporateXaf: 0, totalXaf: 0, ordersCount: 0 };
      bucketMap.set(key, b);
    }
    return b;
  };

  for (const o of activeOrders) {
    const b = ensureBucket(o.createdAt);
    b.b2cXaf += o.totalXaf;
    b.totalXaf += o.totalXaf;
    b.ordersCount += 1;
  }
  for (const m of validProfOrders) {
    const amt = m.agreedTotalXaf > 0 ? m.agreedTotalXaf : m.basePriceXaf * m.quantity;
    const b = ensureBucket(m.createdAt);
    b.metiersXaf += amt;
    b.totalXaf += amt;
    b.ordersCount += 1;
  }
  for (const q of validQuotes) {
    const amt = q.quotedTotalXaf > 0 ? q.quotedTotalXaf : q.depositPaidXaf;
    const b = ensureBucket(q.createdAt);
    b.corporateXaf += amt;
    b.totalXaf += amt;
    b.ordersCount += 1;
  }

  const timeline = Array.from(bucketMap.values()).sort((a, b) => a.key.localeCompare(b.key));

  // Channels Breakdown
  const channelCounts = new Map<string, { value: number; count: number }>();
  for (const o of activeOrders) {
    const prev = channelCounts.get(o.source) || { value: 0, count: 0 };
    prev.value += o.totalXaf;
    prev.count += 1;
    channelCounts.set(o.source, prev);
  }
  const channels: BreakdownSlice[] = Array.from(channelCounts.entries())
    .map(([key, stats]) => ({
      key,
      label: CHANNEL_COLORS[key]?.label || key,
      color: CHANNEL_COLORS[key]?.color || "#737373",
      value: stats.value,
      count: stats.count,
    }))
    .sort((a, b) => b.count - a.count);

  // Payment Mix Breakdown
  const paymentCounts = new Map<string, { value: number; count: number }>();
  for (const o of activeOrders) {
    const prev = paymentCounts.get(o.paymentMethod) || { value: 0, count: 0 };
    prev.value += o.totalXaf;
    prev.count += 1;
    paymentCounts.set(o.paymentMethod, prev);
  }
  const paymentMix: BreakdownSlice[] = Array.from(paymentCounts.entries())
    .map(([key, stats]) => ({
      key,
      label: PAYMENT_COLORS[key]?.label || key,
      color: PAYMENT_COLORS[key]?.color || "#737373",
      value: stats.value,
      count: stats.count,
    }))
    .sort((a, b) => b.value - a.value);

  // Top Products
  const alertMap = new Map<string, number>();
  for (const a of stockAlerts) {
    alertMap.set(a.productId, (alertMap.get(a.productId) || 0) + 1);
  }
  const prodInfoMap = new Map(products.map((p) => [p.id, p]));
  const prodSalesMap = new Map<string, TopProductRow>();

  for (const o of activeOrders) {
    for (const it of o.items) {
      const info = prodInfoMap.get(it.productId);
      const prev = prodSalesMap.get(it.productId) || {
        productId: it.productId,
        name: info?.name || it.productName,
        sku: info?.sku || "-",
        unitsSold: 0,
        revenueXaf: 0,
        stockQty: info?.stockQty ?? 0,
        waitingAlerts: alertMap.get(it.productId) || 0,
      };
      prev.unitsSold += it.quantity;
      prev.revenueXaf += (it.unitPriceXaf + it.extraFeeXaf) * it.quantity;
      prodSalesMap.set(it.productId, prev);
    }
  }
  const topProducts = Array.from(prodSalesMap.values())
    .sort((a, b) => b.revenueXaf - a.revenueXaf)
    .slice(0, 8);

  // Top Cities
  const cityMap = new Map<string, CityStatRow>();
  for (const o of activeOrders) {
    const city = o.deliveryCity.trim() || "Non précisée";
    const prev = cityMap.get(city) || {
      city,
      ordersCount: 0,
      revenueXaf: 0,
      deliveryFeesXaf: 0,
    };
    prev.ordersCount += 1;
    prev.revenueXaf += o.totalXaf;
    prev.deliveryFeesXaf += o.deliveryFeeXaf;
    cityMap.set(city, prev);
  }
  const topCities = Array.from(cityMap.values())
    .sort((a, b) => b.revenueXaf - a.revenueXaf)
    .slice(0, 8);

  // Courier Performance & Cash Reconciliation
  const courierMap = new Map<string, CourierStatRow>();
  for (const o of orders) {
    if (!o.courierName?.trim()) continue;
    const name = o.courierName.trim();
    const prev = courierMap.get(name) || {
      courierName: name,
      deliveredCount: 0,
      returnedCount: 0,
      inTransitCount: 0,
      heldCashXaf: 0,
      remittedCashXaf: 0,
    };
    if (o.status === "LIVRE") prev.deliveredCount += 1;
    else if (o.status === "RETOURNE") prev.returnedCount += 1;
    else if (o.status === "EN_LIVRAISON") prev.inTransitCount += 1;

    const amt = o.amountPaidXaf > 0 ? o.amountPaidXaf : o.totalXaf;
    if (o.paymentStatus === "ENCAISSE_LIVREUR") prev.heldCashXaf += amt;
    if (o.paymentStatus === "VERSE_CAISSE") prev.remittedCashXaf += amt;
    courierMap.set(name, prev);
  }
  const couriers = Array.from(courierMap.values()).sort(
    (a, b) => b.deliveredCount - a.deliveredCount
  );

  return {
    range: {
      period: range.period,
      fromIso: range.from ? range.from.toISOString().slice(0, 10) : null,
      toIso: range.to.toISOString().slice(0, 10),
      label: range.label,
    },
    kpis: {
      totalRevenueXaf,
      b2cRevenueXaf,
      metiersRevenueXaf,
      corporateRevenueXaf,
      cashInVaultXaf,
      courierHeldXaf,
      pendingReceivableXaf,
      totalOrdersCount: activeOrders.length + validProfOrders.length + validQuotes.length,
      avgBasketXaf,
      deliverySuccessRate,
      webAutonomyRate,
      pendingPaymentsCount,
      pendingSmsCount,
    },
    timeline,
    channels,
    paymentMix,
    topProducts,
    topCities,
    couriers,
  };
}

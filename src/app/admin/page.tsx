import Link from "next/link";
import {
  Gem,
  ShoppingBag,
  FileSpreadsheet,
  AlertTriangle,
  Wallet,
  Globe,
  ArrowUpRight,
  Building2,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatXaf } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [
    publishedProducts,
    totalProducts,
    lowStockProducts,
    allOrders,
    allProfessionOrders,
    allQuotes,
    categoriesCount,
    professionsCount,
  ] = await Promise.all([
    prisma.product.count({ where: { isPublished: true } }),
    prisma.product.count(),
    prisma.product.findMany({
      where: { stockQty: { lte: 5 } },
      orderBy: { stockQty: "asc" },
      take: 5,
      select: { id: true, name: true, sku: true, stockQty: true },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.professionOrder.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.quoteRequest.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.count(),
    prisma.profession.count(),
  ]);

  const b2cDeliveredRevenue = allOrders
    .filter((o) => o.status === "LIVRE")
    .reduce((sum, o) => sum + o.totalXaf, 0);

  const metiersValidatedRevenue = allProfessionOrders
    .filter(
      (m) =>
        m.status === "BON_A_GRAVER_VALIDE" ||
        m.status === "EN_GRAVURE" ||
        m.status === "EN_LIVRAISON" ||
        m.status === "LIVRE"
    )
    .reduce((sum, m) => sum + (m.agreedTotalXaf > 0 ? m.agreedTotalXaf : m.basePriceXaf * m.quantity), 0);

  const corporateValidatedRevenue = allQuotes
    .filter((q) => q.status === "VALIDE")
    .reduce((sum, q) => sum + q.quotedTotalXaf, 0);

  const globalRevenue = b2cDeliveredRevenue + metiersValidatedRevenue + corporateValidatedRevenue;

  const cashInVaultXaf =
    allOrders
      .filter((o) => o.paymentStatus === "VERSE_CAISSE" || o.paymentStatus === "ACOMPTE_RECU")
      .reduce((sum, o) => sum + (o.amountPaidXaf > 0 ? o.amountPaidXaf : o.totalXaf), 0) +
    allProfessionOrders.reduce((sum, m) => sum + m.depositPaidXaf, 0) +
    allQuotes.reduce((sum, q) => sum + q.depositPaidXaf, 0);

  const courierHeldXaf = allOrders
    .filter((o) => o.paymentStatus === "ENCAISSE_LIVREUR")
    .reduce((sum, o) => sum + (o.amountPaidXaf > 0 ? o.amountPaidXaf : o.totalXaf), 0);

  const pendingRevenue = allOrders
    .filter((o) => o.status !== "LIVRE" && o.status !== "ANNULE" && o.status !== "RETOURNE")
    .reduce((sum, o) => sum + o.totalXaf, 0);

  const newOrdersCount = allOrders.filter((o) => o.status === "NOUVEAU").length;
  const newQuotesCount = allQuotes.filter((q) => q.status === "NOUVEAU").length;
  const sampleRequestsCount = allQuotes.filter((q) => q.requestType !== "DEVIS").length;
  const seoRatio = totalProducts > 0 ? Math.round((publishedProducts / totalProducts) * 100) : 100;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
            PILOTAGE COMMERCIAL &amp; ATELIER
          </p>
          <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900 mt-0.5">
            Tableau de bord
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-xs text-gray-500">
            Devise active : <strong className="text-gray-900">XAF (FCFA)</strong>
          </p>
          <Link
            href="/admin/rapports"
            className="inline-flex items-center gap-1.5 bg-[#141414] hover:bg-black text-[#d7aa52] text-xs font-semibold px-4 py-2 rounded-lg transition"
          >
            <span>Rapports, Graphes &amp; Exports →</span>
          </Link>
        </div>
      </div>

      {/* Primary Executive KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">CA Global Validé (B2C + B2B)</span>
            <span className="w-8 h-8 rounded-lg bg-[#faf8f5] border border-[#e8d6ad] flex items-center justify-center text-[#b58b38]">
              <Wallet className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-gray-900">{formatXaf(globalRevenue)}</p>
            <p className="text-[11px] text-gray-500 mt-1">
              Caisse : <span className="font-semibold text-emerald-700">{formatXaf(cashInVaultXaf)}</span>
              {courierHeldXaf > 0 ? (
                <>
                  {" "}• Livreurs : <span className="font-semibold text-amber-700">{formatXaf(courierHeldXaf)}</span>
                </>
              ) : (
                <>
                  {" "}• En cours : <span className="font-semibold text-[#b58b38]">{formatXaf(pendingRevenue)}</span>
                </>
              )}
            </p>
          </div>
        </div>

        <Link
          href="/admin/commandes"
          className="bg-white border border-gray-200 hover:border-black rounded-xl p-5 flex flex-col justify-between transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Commandes B2C</span>
            <span className="w-8 h-8 rounded-lg bg-[#faf8f5] border border-gray-200 flex items-center justify-center text-gray-800">
              <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-gray-900">{allOrders.length}</p>
              <p className="text-[11px] text-gray-500 mt-1">
                <span className="font-semibold text-emerald-700">{newOrdersCount} nouvelle(s)</span>{" "}
                à confirmer
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-black transition" />
          </div>
        </Link>

        <Link
          href="/admin/devis"
          className="bg-white border border-gray-200 hover:border-black rounded-xl p-5 flex flex-col justify-between transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Corporate &amp; Échantillons</span>
            <span className="w-8 h-8 rounded-lg bg-[#141414] flex items-center justify-center text-[#d7aa52]">
              <FileSpreadsheet className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl font-bold text-gray-900">{allQuotes.length}</p>
              <p className="text-[11px] text-gray-500 mt-1">
                <span className="font-semibold text-[#b58b38]">{sampleRequestsCount} échantillon(s)</span>{" "}
                • {newQuotesCount} nouveau(x)
              </p>
            </div>
            <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-black transition" />
          </div>
        </Link>

        <Link
          href="/admin/seo"
          className="bg-white border border-gray-200 hover:border-black rounded-xl p-5 flex flex-col justify-between transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Indexation Google</span>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
              <Globe className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <p className="text-2xl font-bold text-gray-900">{seoRatio}%</p>
              <span className="text-[11px] text-gray-500">
                {publishedProducts}/{totalProducts} bijoux
              </span>
            </div>
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-2">
              <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${seoRatio}%` }} />
            </div>
          </div>
        </Link>
      </div>

      {/* Main Two-Column Operational Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent B2C Orders */}
        <section className="xl:col-span-2 bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h2 className="font-serif-title text-lg font-bold text-gray-900">
                Dernières commandes B2C
              </h2>
              <p className="text-[11px] text-gray-500">
                Commandes particuliers avec personnalisations atelier
              </p>
            </div>
            <Link
              href="/admin/commandes"
              className="text-xs font-semibold text-gray-900 hover:text-[#b58b38]"
            >
              Gérer tout →
            </Link>
          </div>

          {allOrders.length === 0 ? (
            <div className="p-10 text-center text-xs text-gray-500">
              Aucune commande enregistrée pour le moment. Les commandes passées sur la boutique
              apparaîtront ici en temps réel.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {allOrders.slice(0, 6).map((order) => (
                <div
                  key={order.id}
                  className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#faf8f5]/70 transition text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-gray-900">{order.reference}</span>
                      <span className="font-medium text-gray-800">{order.customerName}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      {order.deliveryCity} • {order.items.length} article(s) •{" "}
                      {new Date(order.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#b58b38]">{formatXaf(order.totalXaf)}</span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200">
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right column: Catalog overview + Low stock */}
        <div className="space-y-6">
          <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
            <h2 className="font-serif-title text-lg font-bold text-gray-900">Structure catalogue</h2>
            <div className="space-y-2.5 text-xs">
              <Link
                href="/admin/bijoux"
                className="flex items-center justify-between p-3 rounded-lg bg-[#faf8f5] border border-gray-200/80 hover:border-black transition"
              >
                <span className="flex items-center gap-2 font-medium text-gray-800">
                  <Gem className="w-4 h-4 text-[#b58b38]" strokeWidth={1.75} />
                  Bijoux publiés
                </span>
                <span className="font-bold text-gray-900">{publishedProducts}</span>
              </Link>
              <Link
                href="/admin/categories"
                className="flex items-center justify-between p-3 rounded-lg bg-[#faf8f5] border border-gray-200/80 hover:border-black transition"
              >
                <span className="font-medium text-gray-800">Catégories boutique</span>
                <span className="font-bold text-gray-900">{categoriesCount}</span>
              </Link>
              <Link
                href="/admin/metiers"
                className="flex items-center justify-between p-3 rounded-lg bg-[#faf8f5] border border-gray-200/80 hover:border-black transition"
              >
                <span className="font-medium text-gray-800">Collections métiers</span>
                <span className="font-bold text-gray-900">{professionsCount}</span>
              </Link>
              <Link
                href="/admin/corporate"
                className="flex items-center justify-between p-3 rounded-lg bg-[#141414] text-white hover:bg-neutral-800 transition"
              >
                <span className="flex items-center gap-2 font-medium">
                  <Building2 className="w-4 h-4 text-[#d7aa52]" strokeWidth={1.75} />
                  Gammes Corporate B2B
                </span>
                <span className="text-[#d7aa52] font-semibold">Gérer →</span>
              </Link>
            </div>
          </section>

          <section className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif-title text-base font-bold text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" strokeWidth={1.75} />
                Alertes stock (&le; 5)
              </h2>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                Tous les bijoux disposent d&apos;un stock confortable.
              </p>
            ) : (
              <ul className="divide-y divide-gray-100 text-xs">
                {lowStockProducts.map((p) => (
                  <li key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                    <Link
                      href={`/admin/bijoux/${p.id}`}
                      className="font-medium text-gray-800 hover:text-[#b58b38] truncate"
                    >
                      {p.name}
                    </Link>
                    <span className="font-bold text-amber-700 shrink-0">{p.stockQty} pcs</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {/* Recent Corporate Requests */}
      <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="font-serif-title text-lg font-bold text-gray-900">
              Derniers dossiers Corporate &amp; Échantillons
            </h2>
            <p className="text-[11px] text-gray-500">
              Entreprises, institutions et promotions demandant un échantillon ou un devis
            </p>
          </div>
          <Link
            href="/admin/devis"
            className="text-xs font-semibold text-gray-900 hover:text-[#b58b38]"
          >
            Ouvrir le pipeline →
          </Link>
        </div>

        {allQuotes.length === 0 ? (
          <div className="p-10 text-center text-xs text-gray-500">
            Aucune demande corporate reçue pour l&apos;instant.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {allQuotes.slice(0, 5).map((q) => (
              <div
                key={q.id}
                className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs hover:bg-[#faf8f5]/70 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold bg-[#141414] text-[#d7aa52] px-2 py-0.5 rounded text-[11px]">
                      {q.reference}
                    </span>
                    <span className="font-semibold text-gray-900">{q.companyName}</span>
                    <span className="text-gray-500">({q.contactName})</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {q.corporateCategory} • {q.estimatedQty} pcs estimées
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-[#fcf6e8] border border-[#e8d6ad] text-[#9b7424] text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                    {q.requestType.replaceAll("_", " ")}
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200">
                    {q.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

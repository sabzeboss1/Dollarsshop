"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Printer,
  Wallet,
  TrendingUp,
  Globe,
  Truck,
  Calendar,
  FileSpreadsheet,
} from "lucide-react";
import { formatXaf } from "@/lib/utils";
import type {
  BreakdownSlice,
  ExecutiveReportData,
  ReportPeriodKey,
} from "@/server/modules/reporting/reporting.service";

interface ReportsDashboardClientProps {
  report: ExecutiveReportData;
  brandName: string;
  atelierCity: string;
  rccmNumber: string | null;
  niuNumber: string | null;
}

function SvgDonutChart({
  title,
  subtitle,
  slices,
  centerLabel,
  centerValue,
  formatAsCurrency = false,
}: {
  title: string;
  subtitle: string;
  slices: BreakdownSlice[];
  centerLabel: string;
  centerValue: string;
  formatAsCurrency?: boolean;
}) {
  const total = slices.reduce((s, item) => s + (formatAsCurrency ? item.value : item.count), 0);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between gap-4">
      <div>
        <h3 className="font-serif-title text-base font-bold text-gray-900">{title}</h3>
        <p className="text-[11px] text-gray-500">{subtitle}</p>
      </div>

      {total === 0 ? (
        <div className="py-10 text-center text-xs text-gray-400">
          Aucune donnée sur cette période.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative w-36 h-36 shrink-0">
            <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#f3f4f6"
                strokeWidth="16"
              />
              {slices.map((sl) => {
                const metric = formatAsCurrency ? sl.value : sl.count;
                const ratio = metric / total;
                const dash = ratio * circumference;
                const dashOffset = -offsetAcc;
                offsetAcc += dash;
                return (
                  <circle
                    key={sl.key}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={sl.color}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={dashOffset}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span className="text-lg font-bold text-gray-900 leading-none">{centerValue}</span>
              <span className="text-[9px] uppercase tracking-wider text-gray-500 mt-1">
                {centerLabel}
              </span>
            </div>
          </div>

          <ul className="flex-1 w-full space-y-2 text-xs">
            {slices.map((sl) => {
              const metric = formatAsCurrency ? sl.value : sl.count;
              const pct = Math.round((metric / total) * 100);
              return (
                <li key={sl.key} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: sl.color }}
                    />
                    <span className="text-gray-700 truncate">{sl.label}</span>
                  </span>
                  <span className="font-mono font-semibold text-gray-900 shrink-0">
                    {formatAsCurrency ? formatXaf(sl.value) : `${sl.count} (${pct}%)`}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export function ReportsDashboardClient({
  report,
  brandName,
  atelierCity,
  rccmNumber,
  niuNumber,
}: ReportsDashboardClientProps) {
  const router = useRouter();
  const [fromDate, setFromDate] = useState(report.range.fromIso || "");
  const [toDate, setToDate] = useState(report.range.toIso || "");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const exportQuery =
    report.range.period === "custom"
      ? `from=${encodeURIComponent(fromDate)}&to=${encodeURIComponent(toDate)}`
      : `period=${report.range.period}`;

  const selectPeriod = (p: ReportPeriodKey) => {
    router.push(`/admin/rapports?period=${p}`);
  };

  const applyCustomRange = (e: React.FormEvent) => {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (fromDate) qs.set("from", fromDate);
    if (toDate) qs.set("to", toDate);
    router.push(`/admin/rapports?${qs.toString()}`);
  };

  const maxBucketVal = Math.max(1, ...report.timeline.map((b) => b.totalXaf));
  const hoveredBucket = hoveredIdx !== null ? report.timeline[hoveredIdx] : null;

  return (
    <div className="space-y-6">
      {/* Official Print Header (visible on PDF export) */}
      <div className="hidden print:block border-b-2 border-black pb-4 mb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b58b38]">
          RAPPORT EXÉCUTIF DE GESTION &amp; TRÉSORERIE
        </p>
        <div className="flex justify-between items-end mt-1">
          <div>
            <h1 className="font-serif-title text-2xl font-bold text-black">{brandName}</h1>
            <p className="text-xs text-gray-600">
              {atelierCity}
              {rccmNumber ? ` • RCCM: ${rccmNumber}` : ""}
              {niuNumber ? ` • NIU: ${niuNumber}` : ""}
            </p>
          </div>
          <div className="text-right text-xs">
            <p className="font-bold">Période : {report.range.label}</p>
            <p className="text-gray-500">
              Édité le {new Date().toLocaleDateString("fr-FR")}
            </p>
          </div>
        </div>
      </div>

      {/* Period Filters & Export Actions (hidden on print) */}
      <div className="print:hidden bg-white border border-gray-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Quick Period Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: "7j", label: "7 jours" },
                { key: "30j", label: "30 jours" },
                { key: "90j", label: "90 jours" },
                { key: "12m", label: "12 mois" },
                { key: "all", label: "Tout" },
              ] as { key: ReportPeriodKey; label: string }[]
            ).map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => selectPeriod(btn.key)}
                className={`text-xs font-semibold px-3.5 py-2 rounded-lg border transition cursor-pointer ${
                  report.range.period === btn.key
                    ? "bg-black text-white border-black"
                    : "bg-[#faf8f5] text-gray-700 border-gray-200 hover:border-black"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Custom Date Range */}
          <form onSubmit={applyCustomRange} className="flex flex-wrap items-center gap-2 text-xs">
            <Calendar className="w-4 h-4 text-[#b58b38] hidden sm:block" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white"
            />
            <span className="text-gray-400">au</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white"
            />
            <button
              type="submit"
              className="bg-[#141414] hover:bg-black text-[#d7aa52] font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Filtrer
            </button>
          </form>
        </div>

        {/* Multi-Export Bar */}
        <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/api/admin/reports/export?type=synthese&${exportQuery}`}
              className="inline-flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition"
            >
              <Download className="w-3.5 h-3.5 text-[#d7aa52]" />
              <span>Export Synthèse (Excel CSV)</span>
            </a>
            <a
              href={`/api/admin/reports/export?type=paiements&${exportQuery}`}
              className="inline-flex items-center gap-1.5 bg-[#faf8f5] border border-gray-300 hover:border-black text-gray-900 text-xs font-medium px-3 py-2 rounded-lg transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#b58b38]" />
              <span>Journal Paiements</span>
            </a>
            <a
              href={`/api/admin/reports/export?type=produits&${exportQuery}`}
              className="inline-flex items-center gap-1.5 bg-[#faf8f5] border border-gray-300 hover:border-black text-gray-900 text-xs font-medium px-3 py-2 rounded-lg transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#b58b38]" />
              <span>Top Produits</span>
            </a>
            <a
              href={`/api/admin/reports/export?type=livreurs&${exportQuery}`}
              className="inline-flex items-center gap-1.5 bg-[#faf8f5] border border-gray-300 hover:border-black text-gray-900 text-xs font-medium px-3 py-2 rounded-lg transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#b58b38]" />
              <span>Caisse Livreurs</span>
            </a>
            <a
              href="/api/admin/export/orders"
              className="inline-flex items-center gap-1.5 bg-[#faf8f5] border border-gray-300 hover:border-black text-gray-900 text-xs font-medium px-3 py-2 rounded-lg transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-gray-500" />
              <span>Toutes Commandes</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 border border-black bg-white hover:bg-black hover:text-white text-black text-xs font-semibold px-4 py-2 rounded-lg transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimer Rapport PDF A4</span>
          </button>
        </div>
      </div>

      {/* 4 Primary Executive KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">CA Global ({report.range.label})</span>
            <TrendingUp className="w-4 h-4 text-[#b58b38]" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {formatXaf(report.kpis.totalRevenueXaf)}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            B2C : {formatXaf(report.kpis.b2cRevenueXaf)} • B2B/Mét. :{" "}
            {formatXaf(report.kpis.metiersRevenueXaf + report.kpis.corporateRevenueXaf)}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Trésorerie &amp; Caisse</span>
            <Wallet className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-2xl font-bold text-emerald-700 mt-2">
            {formatXaf(report.kpis.cashInVaultXaf)}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            Livreurs : <strong className="text-amber-700">{formatXaf(report.kpis.courierHeldXaf)}</strong> • Reste : {formatXaf(report.kpis.pendingReceivableXaf)}
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">Panier Moyen &amp; Livraison</span>
            <Truck className="w-4 h-4 text-gray-800" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {formatXaf(report.kpis.avgBasketXaf)}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">
            {report.kpis.totalOrdersCount} commandes/dossiers • Succès livraison :{" "}
            <strong className="text-emerald-700">{report.kpis.deliverySuccessRate}%</strong>
          </p>
        </div>

        <div className="bg-[#141414] text-white border border-neutral-800 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-300">Autonomie Site vs WhatsApp</span>
            <Globe className="w-4 h-4 text-[#d7aa52]" />
          </div>
          <p className="text-2xl font-bold text-[#d7aa52] mt-2">
            {report.kpis.webAutonomyRate}%
          </p>
          <p className="text-[11px] text-neutral-400 mt-1">
            Commandes passées en autonomie sur le site • {report.kpis.pendingPaymentsCount} paiement(s) à vérifier
          </p>
        </div>
      </div>

      {/* Main Stacked Bar Chart: Revenue Timeline */}
      <section className="bg-white border border-gray-200 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-serif-title text-lg font-bold text-gray-900">
              Évolution du Chiffre d&apos;Affaires — {report.range.label}
            </h2>
            <p className="text-xs text-gray-500">
              Survolez une barre pour afficher le détail B2C, Corps de Métier et Corporate.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#c59a3f]" /> B2C Boutique
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#141414]" /> Corps de Métier
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" /> Corporate B2B
            </span>
          </div>
        </div>

        {/* Live Hover Readout Bar */}
        <div className="min-h-[32px] px-3 py-1.5 rounded-lg bg-[#faf8f5] border border-gray-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          {hoveredBucket ? (
            <>
              <span className="font-bold text-gray-900">
                {hoveredBucket.label} ({hoveredBucket.ordersCount} dossier(s))
              </span>
              <span className="font-mono text-gray-700">
                Total : <strong className="text-[#b58b38]">{formatXaf(hoveredBucket.totalXaf)}</strong>{" "}
                • B2C : {formatXaf(hoveredBucket.b2cXaf)} • Métiers :{" "}
                {formatXaf(hoveredBucket.metiersXaf)} • Corporate :{" "}
                {formatXaf(hoveredBucket.corporateXaf)}
              </span>
            </>
          ) : (
            <span className="text-gray-500">
              Pic de période : <strong className="text-gray-900">{formatXaf(maxBucketVal)}</strong>{" "}
              sur {report.timeline.length} intervalle(s)
            </span>
          )}
        </div>

        {report.timeline.length === 0 ? (
          <div className="py-12 text-center text-xs text-gray-400">
            Aucune vente enregistrée sur cette période.
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <div className="min-w-[520px] h-56 flex items-end gap-1.5 pt-4 pb-2 border-b border-gray-200">
              {report.timeline.map((b, idx) => {
                const totalPct = (b.totalXaf / maxBucketVal) * 100;
                const b2cPct = b.totalXaf > 0 ? (b.b2cXaf / b.totalXaf) * 100 : 0;
                const metPct = b.totalXaf > 0 ? (b.metiersXaf / b.totalXaf) * 100 : 0;
                const corpPct = b.totalXaf > 0 ? (b.corporateXaf / b.totalXaf) * 100 : 0;
                const showLabel =
                  report.timeline.length <= 12 ||
                  idx % Math.ceil(report.timeline.length / 10) === 0 ||
                  idx === report.timeline.length - 1;

                return (
                  <div
                    key={b.key}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="flex-1 h-full flex flex-col items-center justify-end group cursor-pointer"
                  >
                    <div
                      className="w-full max-w-[34px] rounded-t overflow-hidden flex flex-col-reverse transition-all duration-200 group-hover:opacity-85"
                      style={{
                        height: `${b.totalXaf > 0 ? Math.max(4, totalPct) : 1.5}%`,
                        backgroundColor: b.totalXaf > 0 ? undefined : "#f3f4f6",
                      }}
                    >
                      {b.b2cXaf > 0 && (
                        <div style={{ height: `${b2cPct}%`, backgroundColor: "#c59a3f" }} />
                      )}
                      {b.metiersXaf > 0 && (
                        <div style={{ height: `${metPct}%`, backgroundColor: "#141414" }} />
                      )}
                      {b.corporateXaf > 0 && (
                        <div style={{ height: `${corpPct}%`, backgroundColor: "#059669" }} />
                      )}
                    </div>
                    <span className="text-[9px] text-gray-500 mt-1.5 h-3 truncate max-w-full">
                      {showLabel ? b.label : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Two Donut Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SvgDonutChart
          title="Canaux d'acquisition (Objectif anti-WhatsApp)"
          subtitle="Part des commandes passées directement sur le site vs canaux manuels"
          slices={report.channels}
          centerValue={`${report.kpis.webAutonomyRate}%`}
          centerLabel="Site Web"
        />
        <SvgDonutChart
          title="Répartition des modes de paiement"
          subtitle="Volume en FCFA par canal d'encaissement"
          slices={report.paymentMix}
          centerValue={`${report.paymentMix.reduce((s, i) => s + i.count, 0)}`}
          centerLabel="Commandes"
          formatAsCurrency
        />
      </div>

      {/* Top Products & Top Cities Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-serif-title text-base font-bold text-gray-900">
              Top Bijoux les plus vendus
            </h3>
            <p className="text-[11px] text-gray-500">Classement par chiffre d&apos;affaires généré</p>
          </div>
          {report.topProducts.length === 0 ? (
            <p className="text-xs text-gray-400 py-6 text-center">Aucune vente produit sur la période.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {report.topProducts.map((p) => {
                const maxRev = report.topProducts[0]?.revenueXaf || 1;
                const pct = Math.round((p.revenueXaf / maxRev) * 100);
                return (
                  <div key={p.productId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-gray-900 truncate">
                        {p.name}{" "}
                        <span className="text-[10px] font-normal text-gray-500">
                          ({p.unitsSold} vendu{p.unitsSold > 1 ? "s" : ""} • stock {p.stockQty})
                        </span>
                      </span>
                      <span className="font-mono font-bold text-[#b58b38] shrink-0">
                        {formatXaf(p.revenueXaf)}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#141414] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Top Cities */}
        <section className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-serif-title text-base font-bold text-gray-900">
              Répartition géographique (Top Villes)
            </h3>
            <p className="text-[11px] text-gray-500">Commandes, CA et frais de livraison par ville</p>
          </div>
          {report.topCities.length === 0 ? (
            <p className="text-xs text-gray-400 py-6 text-center">Aucune livraison sur la période.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {report.topCities.map((c) => {
                const maxRev = report.topCities[0]?.revenueXaf || 1;
                const pct = Math.round((c.revenueXaf / maxRev) * 100);
                return (
                  <div key={c.city} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-gray-900">
                        {c.city}{" "}
                        <span className="text-[10px] font-normal text-gray-500">
                          ({c.ordersCount} cmd • livr. {formatXaf(c.deliveryFeesXaf)})
                        </span>
                      </span>
                      <span className="font-mono font-bold text-gray-900 shrink-0">
                        {formatXaf(c.revenueXaf)}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#c59a3f] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Couriers Reconciliation Table */}
      <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h3 className="font-serif-title text-base font-bold text-gray-900">
            Performance Livreurs &amp; Réconciliation Caisse
          </h3>
          <p className="text-[11px] text-gray-500">
            Suivi par livreur des colis livrés, retours, sommes encore en main et versements caisse.
          </p>
        </div>

        {report.couriers.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-500">
            Aucun livreur assigné sur cette période. Assignez vos livreurs dans /admin/commandes pour suivre leur caisse ici.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#faf8f5] border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Livreur</th>
                  <th className="text-right px-3 py-3 font-semibold">Livrées</th>
                  <th className="text-right px-3 py-3 font-semibold">En cours</th>
                  <th className="text-right px-3 py-3 font-semibold">Retours</th>
                  <th className="text-right px-3 py-3 font-semibold">En main (à reverser)</th>
                  <th className="text-right px-4 py-3 font-semibold">Versé en caisse</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {report.couriers.map((c) => (
                  <tr key={c.courierName} className="hover:bg-[#faf8f5]/60">
                    <td className="px-4 py-3 font-bold text-gray-900">{c.courierName}</td>
                    <td className="px-3 py-3 text-right font-mono text-emerald-700 font-semibold">
                      {c.deliveredCount}
                    </td>
                    <td className="px-3 py-3 text-right font-mono">{c.inTransitCount}</td>
                    <td className="px-3 py-3 text-right font-mono text-red-600">
                      {c.returnedCount}
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-bold text-amber-700">
                      {formatXaf(c.heldCashXaf)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-gray-900">
                      {formatXaf(c.remittedCashXaf)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";
import {
  generateExecutiveReport,
  resolveDateRange,
} from "@/server/modules/reporting/reporting.service";

function csvCell(val: string | number | null | undefined): string {
  return `"${String(val ?? "").replace(/"/g, '""')}"`;
}

function buildCsvResponse(filename: string, headers: string[], rows: (string | number | null | undefined)[][]) {
  const lines = [headers.join(";"), ...rows.map((r) => r.map(csvCell).join(";"))];
  const content = "\uFEFF" + lines.join("\r\n");
  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

export async function GET(request: NextRequest) {
  try {
    await requireAdminPermission("ORDERS_READ");
    const sp = request.nextUrl.searchParams;
    const type = sp.get("type") || "synthese";
    const range = resolveDateRange(sp.get("period"), sp.get("from"), sp.get("to"));
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (type === "paiements") {
      const dateFilter = range.from ? { gte: range.from, lte: range.to } : { lte: range.to };
      const payments = await prisma.payment.findMany({
        where: { createdAt: dateFilter },
        orderBy: { createdAt: "desc" },
      });
      return buildCsvResponse(
        `rapport-paiements-${dateStamp}.csv`,
        [
          "Date",
          "Ref_Paiement",
          "Dossier",
          "Methode",
          "Type",
          "Montant_FCFA",
          "ID_Transaction",
          "Tel_Payeur",
          "Statut",
          "Verifie_Par",
        ],
        payments.map((p) => [
          new Date(p.createdAt).toLocaleString("fr-FR"),
          p.reference,
          p.targetReference,
          p.method,
          p.type,
          p.amountXaf,
          p.transactionRef || "",
          p.payerPhone || "",
          p.status,
          p.verifiedBy || "",
        ])
      );
    }

    const report = await generateExecutiveReport(range);

    if (type === "produits") {
      return buildCsvResponse(
        `rapport-produits-${dateStamp}.csv`,
        ["SKU", "Produit", "Unites_Vendues", "CA_FCFA", "Stock_Actuel", "Alertes_SMS_Attente"],
        report.topProducts.map((p) => [
          p.sku,
          p.name,
          p.unitsSold,
          p.revenueXaf,
          p.stockQty,
          p.waitingAlerts,
        ])
      );
    }

    if (type === "livreurs") {
      return buildCsvResponse(
        `rapport-livreurs-${dateStamp}.csv`,
        [
          "Livreur",
          "Colis_Livres",
          "Colis_En_Cours",
          "Retours",
          "Cash_En_Main_FCFA",
          "Verse_Caisse_FCFA",
        ],
        report.couriers.map((c) => [
          c.courierName,
          c.deliveredCount,
          c.inTransitCount,
          c.returnedCount,
          c.heldCashXaf,
          c.remittedCashXaf,
        ])
      );
    }

    if (type === "villes") {
      return buildCsvResponse(
        `rapport-villes-${dateStamp}.csv`,
        ["Ville", "Commandes", "CA_FCFA", "Frais_Livraison_FCFA"],
        report.topCities.map((c) => [c.city, c.ordersCount, c.revenueXaf, c.deliveryFeesXaf])
      );
    }

    // Default: synthese executive report
    return buildCsvResponse(
      `rapport-synthese-${dateStamp}.csv`,
      ["Periode", "Indicateur", "Valeur"],
      [
        [report.range.label, "CA Global Validé (FCFA)", report.kpis.totalRevenueXaf],
        [report.range.label, "CA B2C (FCFA)", report.kpis.b2cRevenueXaf],
        [report.range.label, "CA Corps de Métier (FCFA)", report.kpis.metiersRevenueXaf],
        [report.range.label, "CA Corporate B2B (FCFA)", report.kpis.corporateRevenueXaf],
        [report.range.label, "Encaissé en Caisse (FCFA)", report.kpis.cashInVaultXaf],
        [report.range.label, "En main Livreurs (FCFA)", report.kpis.courierHeldXaf],
        [report.range.label, "Reste à Encaisser (FCFA)", report.kpis.pendingReceivableXaf],
        [report.range.label, "Volume Total Commandes & Dossiers", report.kpis.totalOrdersCount],
        [report.range.label, "Panier Moyen B2C (FCFA)", report.kpis.avgBasketXaf],
        [report.range.label, "Taux Livraison Réussie (%)", report.kpis.deliverySuccessRate],
        [report.range.label, "Autonomie Site Web vs WhatsApp (%)", report.kpis.webAutonomyRate],
        ...report.timeline.map((t) => [
          t.label,
          `CA Période (B2C: ${t.b2cXaf} | Métiers: ${t.metiersXaf} | Corp: ${t.corporateXaf})`,
          t.totalXaf,
        ]),
      ]
    );
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("GET /api/admin/reports/export error:", err);
    return NextResponse.json({ error: "Erreur export rapport." }, { status: 500 });
  }
}

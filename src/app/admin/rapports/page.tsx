import { getStoreConfig } from "@/lib/settings";
import {
  generateExecutiveReport,
  resolveDateRange,
} from "@/server/modules/reporting/reporting.service";
import { ReportsDashboardClient } from "@/components/admin/ReportsDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminRapportsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; from?: string; to?: string }>;
}) {
  const sp = await searchParams;
  const range = resolveDateRange(sp.period, sp.from, sp.to);

  const [report, config] = await Promise.all([
    generateExecutiveReport(range),
    getStoreConfig(),
  ]);

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          PILOTAGE DIRECTION • GRAPHIQUES &amp; EXPORTS
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Rapports &amp; Statistiques
        </h1>
        <p className="text-xs text-gray-600 mt-1">
          Analyse du chiffre d&apos;affaires B2C &amp; B2B, suivi de caisse livreurs, autonomie site vs WhatsApp et exports Excel / PDF A4.
        </p>
      </div>

      <ReportsDashboardClient
        report={report}
        brandName={config.brandName}
        atelierCity={config.atelierCity}
        rccmNumber={config.rccmNumber}
        niuNumber={config.niuNumber}
      />
    </div>
  );
}

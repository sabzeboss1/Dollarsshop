import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStoreConfig } from "@/lib/settings";
import { formatXaf } from "@/lib/utils";
import { PrintTriggerButton } from "@/components/admin/PrintTriggerButton";

export const dynamic = "force-dynamic";

interface ProformaLine {
  description: string;
  quantity: number;
  unitPriceXaf: number;
}

export default async function PrintQuotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [quote, config] = await Promise.all([
    prisma.quoteRequest.findUnique({ where: { id } }),
    getStoreConfig(),
  ]);

  if (!quote) notFound();

  const quoteLines: ProformaLine[] = Array.isArray(quote.quoteLines)
    ? (quote.quoteLines as unknown as ProformaLine[])
    : [];

  const hasProforma = quoteLines.length > 0 && quote.quotedTotalXaf > 0;
  const subtotalLines = quoteLines.reduce((sum, l) => sum + l.quantity * l.unitPriceXaf, 0);
  const discountAmount = Math.round(subtotalLines * (quote.discountPercent / 100));
  const requiredDeposit = Math.round(quote.quotedTotalXaf * (quote.depositPercent / 100));
  const remainingBalance = Math.max(0, quote.quotedTotalXaf - quote.depositPaidXaf);

  const validUntilDate = new Date(quote.updatedAt);
  validUntilDate.setDate(validUntilDate.getDate() + (quote.validityDays || 30));

  return (
    <div className="max-w-3xl mx-auto">
      <PrintTriggerButton backHref="/admin/devis" />

      <div className="bg-white border border-gray-300 rounded-xl p-8 print:border-0 print:p-0 space-y-6 text-gray-900">
        {/* Official Header */}
        <div className="flex items-start justify-between border-b-2 border-black pb-5">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#b58b38]">
              {hasProforma
                ? "FACTURE PROFORMA / DEVIS OFFICIEL B2B"
                : "DOSSIER CORPORATE • ÉCHANTILLON & BRIEF"}
            </p>
            <h1 className="font-serif-title text-2xl font-bold mt-1">{config.brandName}</h1>
            <p className="text-xs text-gray-600 mt-0.5">
              {config.atelierCity} • {config.contactPhone} • {config.contactEmail}
            </p>
            {(config.rccmNumber || config.niuNumber) && (
              <p className="text-[11px] text-gray-500 mt-0.5 font-mono">
                {config.rccmNumber ? `RCCM : ${config.rccmNumber}` : ""}
                {config.rccmNumber && config.niuNumber ? " • " : ""}
                {config.niuNumber ? `NIU : ${config.niuNumber}` : ""}
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="font-mono text-base font-bold">{quote.reference}</p>
            <p className="text-xs text-gray-600">
              Émis le : {new Date(quote.updatedAt).toLocaleDateString("fr-FR")}
            </p>
            {hasProforma && (
              <p className="text-xs text-gray-600">
                Valable jusqu&apos;au : {validUntilDate.toLocaleDateString("fr-FR")}
              </p>
            )}
            <p className="text-[10px] font-bold uppercase mt-1.5 px-2 py-0.5 border border-black inline-block rounded">
              {hasProforma ? "FACTURE PROFORMA" : quote.requestType.replaceAll("_", " ")}
            </p>
          </div>
        </div>

        {/* Client & Project Info */}
        <div className="grid grid-cols-2 gap-6 text-xs bg-[#faf8f5] print:bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Organisation destinataire
            </p>
            <p className="font-bold text-sm">{quote.companyName}</p>
            <p className="mt-0.5">À l&apos;attention de : {quote.contactName}</p>
            <p>Tél. : {quote.phone}</p>
            <p>E-mail : {quote.email}</p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Références fabrication
            </p>
            <p>
              <strong>Gamme :</strong> {quote.corporateCategory}
            </p>
            <p>
              <strong>Volume estimé :</strong> {quote.estimatedQty} pièces
            </p>
            {quote.sampleType && (
              <p>
                <strong>Protocole échantillon :</strong>{" "}
                {quote.sampleType === "RDV_SIEGE"
                  ? "Présentation au siège"
                  : quote.sampleType === "PROTOTYPE_LOGO"
                  ? "Prototype gravé logo"
                  : "Kit générique atelier"}
              </p>
            )}
            {quote.targetDate && (
              <p>
                <strong>Échéance souhaitée :</strong> {quote.targetDate}
              </p>
            )}
          </div>
        </div>

        {/* Priced Proforma Table when lines exist */}
        {hasProforma && (
          <div className="space-y-4">
            <div className="border border-gray-300 rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#141414] text-white print:bg-gray-100 print:text-black">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-semibold">
                      Désignation &amp; Spécifications Atelier
                    </th>
                    <th className="text-right px-3 py-2.5 font-semibold">Qté</th>
                    <th className="text-right px-3 py-2.5 font-semibold">P.U. (FCFA)</th>
                    <th className="text-right px-4 py-2.5 font-semibold">Montant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {quoteLines.map((line, index) => (
                    <tr key={index}>
                      <td className="px-4 py-3 font-medium text-gray-900">{line.description}</td>
                      <td className="px-3 py-3 text-right font-mono">{line.quantity}</td>
                      <td className="px-3 py-3 text-right font-mono">
                        {formatXaf(line.unitPriceXaf)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold">
                        {formatXaf(line.quantity * line.unitPriceXaf)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              {/* Payment & Production Conditions */}
              <div className="border border-gray-200 rounded-lg p-3.5 text-[11px] space-y-1.5 bg-[#faf8f5] print:bg-white">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  Conditions de règlement &amp; fabrication
                </p>
                <p>
                  • <strong>Acompte de lancement ({quote.depositPercent}%) :</strong>{" "}
                  {formatXaf(requiredDeposit)} à la commande (validation Bon à Tirer).
                </p>
                {quote.depositPaidXaf > 0 && (
                  <p className="text-emerald-800 font-semibold">
                    • Acompte déjà versé : {formatXaf(quote.depositPaidXaf)} — Solde à la livraison :{" "}
                    {formatXaf(remainingBalance)}.
                  </p>
                )}
                <p>
                  • Modes acceptés : Virement bancaire, Orange Money, MTN MoMo ou Espèces contre reçu.
                </p>
                <p>• Validité de la présente proforma : {quote.validityDays} jours.</p>
              </div>

              {/* Financial Summary */}
              <div className="border border-gray-300 rounded-lg p-4 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sous-total fabrication</span>
                  <span className="font-mono font-medium">{formatXaf(subtotalLines)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Remise volume ({quote.discountPercent}%)</span>
                    <span className="font-mono font-medium">-{formatXaf(discountAmount)}</span>
                  </div>
                )}
                {quote.setupFeeXaf > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Frais de matrice / poinçon initial</span>
                    <span className="font-mono font-medium">{formatXaf(quote.setupFeeXaf)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t-2 border-black text-sm font-bold">
                  <span>TOTAL NET À PAYER</span>
                  <span className="font-mono">{formatXaf(quote.quotedTotalXaf)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {(quote.deliveryCity || quote.deliveryAddress) && (
          <div className="border border-gray-300 rounded-lg p-3.5 text-xs">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Lieu de livraison / remise échantillon
            </p>
            <p className="font-semibold">
              {quote.deliveryCity} {quote.deliveryAddress ? `— ${quote.deliveryAddress}` : ""}
            </p>
          </div>
        )}

        <div className="border border-gray-300 rounded-lg p-4 text-xs space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
            Cahier des charges &amp; observations
          </p>
          <p className="whitespace-pre-line leading-relaxed">{quote.details}</p>
        </div>

        <div className="grid grid-cols-2 gap-8 pt-6 text-xs text-gray-600">
          <div className="border-t border-gray-300 pt-2">
            <p className="font-semibold text-gray-900">Direction Commerciale DB Industrie</p>
            <p className="text-[10px] text-gray-500 mt-0.5">Cachet &amp; Signature</p>
          </div>
          <div className="border-t border-gray-300 pt-2">
            <p className="font-semibold text-gray-900">Bon pour accord Client</p>
            <p className="text-[10px] text-gray-500 mt-0.5">
              Date, cachet et mention « Bon pour accord »
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

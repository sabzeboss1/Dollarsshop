import { prisma } from "@/lib/prisma";
import { QuotesTableClient, type QuoteLineItem } from "@/components/admin/QuotesTableClient";

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  const quotes = await prisma.quoteRequest.findMany({
    orderBy: { createdAt: "desc" },
  });

  const rows = quotes.map((q) => ({
    id: q.id,
    reference: q.reference,
    requestType: q.requestType,
    sampleType: q.sampleType,
    companyName: q.companyName,
    contactName: q.contactName,
    email: q.email,
    phone: q.phone,
    corporateCategory: q.corporateCategory,
    selectedItems: Array.isArray(q.selectedItems)
      ? (q.selectedItems as { name: string; quantity: number }[])
      : null,
    quoteLines: Array.isArray(q.quoteLines)
      ? (q.quoteLines as unknown as QuoteLineItem[])
      : null,
    setupFeeXaf: q.setupFeeXaf,
    discountPercent: q.discountPercent,
    quotedTotalXaf: q.quotedTotalXaf,
    depositPercent: q.depositPercent,
    depositPaidXaf: q.depositPaidXaf,
    validityDays: q.validityDays,
    professionSlug: q.professionSlug,
    estimatedQty: q.estimatedQty,
    targetDate: q.targetDate,
    meetingSlot: q.meetingSlot,
    deliveryCity: q.deliveryCity,
    deliveryAddress: q.deliveryAddress,
    details: q.details,
    logoFileUrl: q.logoFileUrl,
    status: q.status,
    adminNotes: q.adminNotes,
    createdAt: q.createdAt.toISOString(),
  }));

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          DB INDUSTRIE • B2B, DEVIS PROFORMA &amp; ÉCHANTILLONS
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Dossiers Corporate &amp; Proforma ({rows.length})
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Chiffrez vos lignes de fabrication, frais de matrice, remises volume et suivez les acomptes versés avant lancement atelier.
        </p>
      </div>

      <QuotesTableClient quotes={rows} />
    </div>
  );
}

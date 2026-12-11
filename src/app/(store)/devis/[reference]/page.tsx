import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ClientQuotePortal } from "@/components/store/ClientQuotePortal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Devis Proforma B2B — DB Industrie",
  robots: { index: false, follow: false },
};

export default async function ClientDevisPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const quote = await prisma.quoteRequest.findUnique({
    where: { reference: reference.trim().toUpperCase() },
  });

  if (!quote) notFound();

  const quoteLines = Array.isArray(quote.quoteLines)
    ? (quote.quoteLines as { description: string; quantity: number; unitPriceXaf: number }[])
    : [];

  return (
    <div className="px-4 sm:px-6 py-8 sm:py-12">
      <ClientQuotePortal
        reference={quote.reference}
        companyName={quote.companyName}
        contactName={quote.contactName}
        corporateCategory={quote.corporateCategory}
        quoteLines={quoteLines}
        setupFeeXaf={quote.setupFeeXaf}
        discountPercent={quote.discountPercent}
        quotedTotalXaf={quote.quotedTotalXaf}
        depositPercent={quote.depositPercent}
        depositPaidXaf={quote.depositPaidXaf}
        validityDays={quote.validityDays}
        approvedByClientAt={quote.approvedByClientAt?.toISOString() ?? null}
        approvedByClientName={quote.approvedByClientName}
      />
    </div>
  );
}

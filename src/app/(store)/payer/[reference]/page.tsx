import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStoreConfig } from "@/lib/settings";
import { resolvePaymentTarget } from "@/server/modules/payments/payment.service";
import { PaymentPageClient } from "@/components/store/PaymentPageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Règlement Mobile Money & Justificatif",
  robots: { index: false, follow: false },
};

export default async function PayerReferencePage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const [target, config] = await Promise.all([
    resolvePaymentTarget(reference),
    getStoreConfig(),
  ]);

  if (!target) notFound();

  return (
    <div className="px-4 sm:px-6 py-8 sm:py-12">
      <PaymentPageClient
        target={target}
        paymentConfig={{
          omMerchantCode: config.omMerchantCode,
          omMerchantName: config.omMerchantName,
          omUssdTemplate: config.omUssdTemplate,
          momoMerchantCode: config.momoMerchantCode,
          momoMerchantName: config.momoMerchantName,
          momoUssdTemplate: config.momoUssdTemplate,
          paymentExpiryHours: config.paymentExpiryHours,
        }}
      />
    </div>
  );
}

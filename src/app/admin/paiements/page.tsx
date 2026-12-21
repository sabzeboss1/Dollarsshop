import Link from "next/link";
import { Settings } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PaymentsQueueClient } from "@/components/admin/PaymentsQueueClient";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  const pendingCount = payments.filter((p) => p.status === "EN_VERIFICATION").length;

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
            MOBILE MONEY MANUEL &amp; VIREMENTS • CONTRÔLE CAISSE
          </p>
          <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
            Vérification des paiements ({pendingCount} en attente)
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Vérifiez l&apos;ID de transaction ou la capture sur votre téléphone marchand : un clic
            valide la commande et met en file le SMS client.
          </p>
        </div>
        <Link
          href="/admin/parametres?tab=paiement"
          className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition shrink-0 w-fit"
        >
          <Settings className="w-4 h-4 text-[#d7aa52]" strokeWidth={1.75} />
          <span>Configurer codes OM / MoMo</span>
        </Link>
      </div>

      <PaymentsQueueClient
        payments={payments.map((p) => ({
          ...p,
          verifiedAt: p.verifiedAt?.toISOString() ?? null,
          createdAt: p.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}

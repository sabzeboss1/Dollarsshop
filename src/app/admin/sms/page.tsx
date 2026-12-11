import { prisma } from "@/lib/prisma";
import { SmsQueueClient } from "@/components/admin/SmsQueueClient";

export const dynamic = "force-dynamic";

export default async function AdminSmsPage() {
  const [messages, pendingAlerts] = await Promise.all([
    prisma.smsMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
    }),
    prisma.stockAlert.findMany({
      where: { notifiedAt: null },
      include: { product: { select: { id: true, name: true, stockQty: true } } },
    }),
  ]);

  const demandMap = new Map<
    string,
    { productId: string; productName: string; stockQty: number; waitingCount: number }
  >();
  for (const a of pendingAlerts) {
    const existing = demandMap.get(a.productId);
    if (existing) {
      existing.waitingCount += 1;
    } else {
      demandMap.set(a.productId, {
        productId: a.productId,
        productName: a.product.name,
        stockQty: a.product.stockQty,
        waitingCount: 1,
      });
    }
  }

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          NOTIFICATIONS SUIVI &amp; RÉASSORT • FILE SMS
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          File d&apos;envoi SMS ({messages.filter((m) => m.status === "EN_ATTENTE").length} en attente)
        </h1>
        <p className="text-xs text-gray-600 mt-1">
          En attendant le branchement d&apos;un fournisseur SMS automatique, cliquez sur « Ouvrir SMS » depuis votre téléphone pour envoyer chaque notification pré-remplie en 1 geste.
        </p>
      </div>

      <SmsQueueClient
        messages={messages.map((m) => ({
          ...m,
          sentAt: m.sentAt?.toISOString() ?? null,
          createdAt: m.createdAt.toISOString(),
        }))}
        stockDemand={Array.from(demandMap.values()).sort(
          (a, b) => b.waitingCount - a.waitingCount
        )}
      />
    </div>
  );
}

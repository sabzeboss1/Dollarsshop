import Link from "next/link";
import { Plus, Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { OrdersTableClient } from "@/components/admin/OrdersTableClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  const rows = orders.map((o) => ({
    id: o.id,
    reference: o.reference,
    source: o.source,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    deliveryCity: o.deliveryCity,
    deliveryAddress: o.deliveryAddress,
    subtotalXaf: o.subtotalXaf,
    discountXaf: o.discountXaf,
    deliveryFeeXaf: o.deliveryFeeXaf,
    totalXaf: o.totalXaf,
    paymentStatus: o.paymentStatus,
    collectedMethod: o.collectedMethod,
    amountPaidXaf: o.amountPaidXaf,
    courierName: o.courierName,
    courierPhone: o.courierPhone,
    returnReason: o.returnReason,
    status: o.status,
    notes: o.notes,
    createdAt: o.createdAt.toISOString(),
    items: o.items,
  }));

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
            MULTI-CANAL • LIVREURS &amp; ENCAISSEMENTS
          </p>
          <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
            Commandes B2C &amp; Boutique ({rows.length})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/api/admin/export/orders"
            className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black bg-white text-gray-800 text-xs font-medium px-3.5 py-2.5 rounded-lg transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV Comptable</span>
          </a>
          <Link
            href="/admin/commandes/nouvelle"
            className="inline-flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
            <span>Saisir vente WhatsApp / Boutique</span>
          </Link>
        </div>
      </div>

      <OrdersTableClient orders={rows} />
    </div>
  );
}

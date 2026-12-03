import { prisma } from "@/lib/prisma";
import { ProfessionOrdersTableClient } from "@/components/admin/ProfessionOrdersTableClient";

export const dynamic = "force-dynamic";

export default async function AdminDossiersMetiersPage() {
  const orders = await prisma.professionOrder.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      rosterMembers: { orderBy: { createdAt: "asc" } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          DISTINCTIONS, PROMOTIONS &amp; COMMANDES SUR MESURE (MET)
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Dossiers Corps de Métier ({orders.length})
        </h1>
        <p className="text-xs text-gray-600 mt-1">
          Pièces individuelles gravées, listes nominatives de promotions par lien délégué, suivi des acomptes et export CSV atelier.
        </p>
      </div>

      <ProfessionOrdersTableClient
        orders={orders.map((o) => ({
          ...o,
          createdAt: o.createdAt.toISOString(),
          rosterMembers: o.rosterMembers.map((m) => ({
            ...m,
            createdAt: m.createdAt.toISOString(),
          })),
        }))}
      />
    </div>
  );
}

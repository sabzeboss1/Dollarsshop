import { prisma } from "@/lib/prisma";
import { ManualOrderFormClient } from "@/components/admin/ManualOrderFormClient";

export const dynamic = "force-dynamic";

export default async function NewManualOrderPage() {
  const [products, zones] = await Promise.all([
    prisma.product.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        sku: true,
        priceXaf: true,
        stockQty: true,
        metalColors: true,
        availableSizes: true,
        materialOptions: true,
      },
    }),
    prisma.deliveryZone.findMany({
      orderBy: { sortOrder: "asc" },
      select: { city: true, feeXaf: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          SAISIE MULTI-CANAL • WHATSAPP / BOUTIQUE / INSTAGRAM
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Nouvelle vente manuelle
        </h1>
        <p className="text-xs text-gray-600 mt-1">
          Centralisez les ventes conclues hors site pour maintenir un stock exact et un chiffre
          d&apos;affaires complet.
        </p>
      </div>

      <ManualOrderFormClient products={products} zones={zones} />
    </div>
  );
}

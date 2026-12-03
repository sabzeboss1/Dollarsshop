import { prisma } from "@/lib/prisma";
import { CorporateManagerClient } from "@/components/admin/CorporateManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCorporatePage() {
  const items = await prisma.corporateCategory.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          DB INDUSTRIE • OFFRE B2B
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Gammes Corporate ({items.length})
        </h1>
      </div>

      <CorporateManagerClient items={items} />
    </div>
  );
}

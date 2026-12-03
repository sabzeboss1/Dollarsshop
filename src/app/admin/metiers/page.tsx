import { prisma } from "@/lib/prisma";
import { ProfessionsManagerClient } from "@/components/admin/ProfessionsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminMetiersPage() {
  const professions = await prisma.profession.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          DISTINCTIONS &amp; VOCATIONS
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Bijoux par corps de métier ({professions.length})
        </h1>
      </div>

      <ProfessionsManagerClient
        professions={professions.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          badgeLabel: p.badgeLabel,
          description: p.description,
          imageUrl: p.imageUrl,
          sortOrder: p.sortOrder,
          seoTitle: p.seoTitle,
          seoDescription: p.seoDescription,
          productCount: p._count.products,
        }))}
      />
    </div>
  );
}

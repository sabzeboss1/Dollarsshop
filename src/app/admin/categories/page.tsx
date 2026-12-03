import { prisma } from "@/lib/prisma";
import { CategoriesManagerClient } from "@/components/admin/CategoriesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          ARBORESCENCE B2C &amp; SEO
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Gestion des catégories ({categories.length})
        </h1>
      </div>

      <CategoriesManagerClient
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          imageUrl: c.imageUrl,
          sortOrder: c.sortOrder,
          seoTitle: c.seoTitle,
          seoDescription: c.seoDescription,
          productCount: c._count.products,
        }))}
      />
    </div>
  );
}

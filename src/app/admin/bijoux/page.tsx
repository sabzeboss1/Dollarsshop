import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductsTableClient } from "@/components/admin/ProductsTableClient";

export const dynamic = "force-dynamic";

export default async function AdminBijouxPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true } },
      profession: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
    },
  });

  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    priceXaf: p.priceXaf,
    stockQty: p.stockQty,
    isPublished: p.isPublished,
    isCustomizable: p.isCustomizable,
    categoryName: p.category.name,
    professionName: p.profession?.name || null,
    imageUrl: p.images[0]?.url || "/images/demo/product-default.svg",
    hasSeoMeta: Boolean(p.seoTitle && p.seoDescription),
  }));

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
            CATALOGUE &amp; INDEXATION GOOGLE
          </p>
          <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
            Gestion des bijoux ({rows.length})
          </h1>
        </div>
        <Link
          href="/admin/bijoux/nouveau"
          className="inline-flex items-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs font-medium px-4 py-2.5 rounded-lg transition w-fit"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          <span>Nouveau bijou</span>
        </Link>
      </div>

      <ProductsTableClient products={rows} />
    </div>
  );
}

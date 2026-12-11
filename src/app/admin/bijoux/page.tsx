import Link from "next/link";
import { Plus, Search } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ProductsTableClient } from "@/components/admin/ProductsTableClient";
import { Pagination } from "@/components/store/Pagination";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 30;

export default async function AdminBijouxPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const currentPage = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const whereClause: Prisma.ProductWhereInput = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { sku: { contains: q, mode: "insensitive" } },
          { material: { contains: q, mode: "insensitive" } },
          { category: { name: { contains: q, mode: "insensitive" } } },
        ],
      }
    : {};

  const [totalCount, products] = await Promise.all([
    prisma.product.count({ where: whereClause }),
    prisma.product.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { name: true } },
        profession: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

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
            Gestion des bijoux ({totalCount})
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

      {/* Server-side SQL search for 1000+ products */}
      <form method="GET" action="/admin/bijoux" className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Rechercher par nom, SKU, catégorie..."
            className="w-full text-xs pl-9 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>
        <button
          type="submit"
          className="bg-black text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
        >
          Filtrer
        </button>
        {q && (
          <Link
            href="/admin/bijoux"
            className="border border-gray-300 bg-white text-gray-700 text-xs font-medium px-3 py-2 rounded-lg flex items-center"
          >
            Effacer
          </Link>
        )}
      </form>

      <ProductsTableClient products={rows} />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        basePath="/admin/bijoux"
        searchParams={{ q: q || undefined }}
      />
    </div>
  );
}

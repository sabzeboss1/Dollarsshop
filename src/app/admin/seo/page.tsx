import Link from "next/link";
import { Globe, CheckCircle2, AlertTriangle, ExternalLink, Pencil } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SeoRevalidateButton } from "@/components/admin/SeoRevalidateButton";
import { Pagination } from "@/components/store/Pagination";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 30;

export default async function AdminSeoPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const currentPage = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const [totalProducts, publishedCount, products, categoriesCount, professionsCount] =
    await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { isPublished: true } }),
      prisma.product.findMany({
        orderBy: { updatedAt: "desc" },
        skip: (currentPage - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        include: {
          category: { select: { name: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
      }),
      prisma.category.count(),
      prisma.profession.count(),
    ]);

  const totalPages = Math.max(1, Math.ceil(totalProducts / PAGE_SIZE));
  const realPhotosCount = products.filter(
    (p) => p.images[0] && !p.images[0].url.includes("/images/demo/")
  ).length;
  const totalSitemapUrls = 8 + 3 + publishedCount + categoriesCount + professionsCount;

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
            RÉFÉRENCEMENT NATUREL &amp; GOOGLE SHOPPING
          </p>
          <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
            Centre d&apos;Indexation Google
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Chaque bijou publié est automatiquement généré en HTML serveur (SSR/ISR) avec JSON-LD
            Schema.org <code className="bg-white px-1.5 py-0.5 rounded border border-gray-200">Product</code> et inscrit dans <code className="bg-white px-1.5 py-0.5 rounded border border-gray-200">/sitemap.xml</code>.
          </p>
        </div>
        <SeoRevalidateButton />
      </div>

      {/* SEO Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">URLs dans /sitemap.xml</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{totalSitemapUrls}</p>
          <Link
            href="/sitemap.xml"
            target="_blank"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#b58b38] hover:underline mt-1"
          >
            <span>Inspecter sitemap.xml</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">Bijoux indexables</p>
          <p className="text-2xl font-bold text-emerald-700 mt-2">
            {publishedCount}{" "}
            <span className="text-xs font-normal text-gray-400">/ {totalProducts}</span>
          </p>
          <p className="text-[11px] text-gray-500 mt-1">JSON-LD Product + Prix XAF actif</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">Photos réelles vs Démo</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">
            {realPhotosCount}{" "}
            <span className="text-xs font-normal text-gray-400">/ {products.length}</span>
          </p>
          <p className="text-[11px] text-gray-500 mt-1">Remplacez les visuels démo par vos photos</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <p className="text-xs text-gray-500">Flux Google Shopping &amp; Guides</p>
          <p className="text-sm font-bold text-emerald-700 mt-2 flex items-center gap-1.5">
            <Globe className="w-4 h-4" />
            Merchant XML &amp; Guides actifs
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <Link
              href="/feeds/google-merchant.xml"
              target="_blank"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#b58b38] hover:underline"
            >
              <span>Flux Merchant XML</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/robots.txt"
              target="_blank"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-600 hover:underline"
            >
              <span>robots.txt</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Per-product SEO audit */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="font-serif-title text-lg font-bold text-gray-900">
            Audit d&apos;indexation produit par produit
          </h2>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-gray-200 bg-[#faf8f5] text-gray-600 uppercase tracking-wider text-[10px]">
              <th className="py-3 px-4">Bijou &amp; URL canonique</th>
              <th className="py-3 px-4">Statut Google</th>
              <th className="py-3 px-4">Titre &amp; Meta</th>
              <th className="py-3 px-4">Photo produit</th>
              <th className="py-3 px-4 text-right">Optimiser</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((p) => {
              const hasRealImg = Boolean(p.images[0] && !p.images[0].url.includes("/images/demo/"));
              const hasCustomMeta = Boolean(p.seoTitle && p.seoDescription);
              return (
                <tr key={p.id} className="hover:bg-[#faf8f5]/60">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-gray-900">{p.name}</p>
                    <Link
                      href={`/bijoux/${p.slug}`}
                      target="_blank"
                      className="text-[11px] font-mono text-gray-500 hover:text-[#b58b38]"
                    >
                      /bijoux/{p.slug}
                    </Link>
                  </td>
                  <td className="py-3 px-4">
                    {p.isPublished ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Dans sitemap.xml
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-gray-500">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Non publié
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[11px] font-medium ${
                        hasCustomMeta ? "text-emerald-700" : "text-gray-600"
                      }`}
                    >
                      {hasCustomMeta ? "Personnalisé" : "Auto (Prix + Nom)"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {hasRealImg ? (
                      <span className="text-emerald-700 font-medium">Photo studio uploadée</span>
                    ) : (
                      <span className="text-amber-700 font-medium">Visuel démo à remplacer</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/admin/bijoux/${p.id}`}
                      className="inline-flex items-center gap-1 border border-gray-200 hover:border-black px-2.5 py-1.5 rounded-lg text-gray-700 hover:text-black transition"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Éditer SEO</span>
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        basePath="/admin/seo"
      />
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import { ReviewsManagerClient } from "@/components/admin/ReviewsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminAvisPage() {
  const reviews = await prisma.review.findMany({
    orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
    include: { product: { select: { name: true, slug: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          CONFIANCE &amp; ÉTOILES GOOGLE (AGGREGATERATING)
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Avis clients ({reviews.length})
        </h1>
        <p className="text-xs text-gray-600 mt-1">
          Les avis approuvés s&apos;affichent sur la fiche bijou et enrichissent automatiquement le
          JSON-LD Google pour faire apparaître les étoiles dans les résultats de recherche.
        </p>
      </div>

      <ReviewsManagerClient
        reviews={reviews.map((r) => ({
          id: r.id,
          authorName: r.authorName,
          authorCity: r.authorCity,
          rating: r.rating,
          comment: r.comment,
          isApproved: r.isApproved,
          createdAt: r.createdAt.toISOString(),
          productName: r.product.name,
          productSlug: r.product.slug,
        }))}
      />
    </div>
  );
}

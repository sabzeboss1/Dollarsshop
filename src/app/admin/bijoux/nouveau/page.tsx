import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [categories, professions, measurementGuides] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.profession.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.measurementGuide.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, durationSec: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          NOUVELLE CRÉATION
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Ajouter un bijou au catalogue
        </h1>
      </div>

      <ProductForm
        categories={categories}
        professions={professions}
        measurementGuides={measurementGuides}
      />
    </div>
  );
}

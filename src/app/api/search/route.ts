import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function normalizeText(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export async function GET(request: NextRequest) {
  const rawQ = request.nextUrl.searchParams.get("q") || "";
  const q = normalizeText(rawQ);

  if (q.length < 1) {
    return NextResponse.json({
      products: [],
      categories: [],
      professions: [],
      corporate: [],
    });
  }

  const tokens = q.split(/\s+/).filter(Boolean);
  const matchesAll = (haystack: string) => {
    const norm = normalizeText(haystack);
    return tokens.every((t) => norm.includes(t));
  };

  const [allProducts, allCategories, allProfessions, allCorporate] = await Promise.all([
    prisma.product.findMany({
      where: { isPublished: true },
      orderBy: [{ isNew: "desc" }, { createdAt: "desc" }],
      include: {
        category: { select: { name: true, slug: true } },
        profession: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.profession.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.corporateCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const products = allProducts
    .filter((p) =>
      matchesAll(
        `${p.name} ${p.sku} ${p.material} ${p.shortDesc} ${p.badge || ""} ${p.category.name} ${
          p.profession?.name || ""
        }`
      )
    )
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      priceXaf: p.priceXaf,
      stockQty: p.stockQty,
      categoryName: p.category.name,
      imageUrl: p.images[0]?.url || "/images/demo/product-default.svg",
    }));

  const categories = allCategories
    .filter((c) => matchesAll(`${c.name} ${c.description || ""}`))
    .slice(0, 4)
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
    }));

  const professions = allProfessions
    .filter((m) => matchesAll(`${m.name} ${m.badgeLabel} ${m.description}`))
    .slice(0, 3)
    .map((m) => ({
      id: m.id,
      name: m.name,
      slug: m.slug,
      badgeLabel: m.badgeLabel,
    }));

  const corporate = allCorporate
    .filter((corp) => matchesAll(`${corp.name} ${corp.description}`))
    .slice(0, 3)
    .map((corp) => ({
      id: corp.id,
      name: corp.name,
      slug: corp.slug,
    }));

  return NextResponse.json({
    products,
    categories,
    professions,
    corporate,
  });
}

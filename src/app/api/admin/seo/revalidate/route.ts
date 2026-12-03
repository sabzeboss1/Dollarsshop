import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function POST() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const [products, categories, professions] = await Promise.all([
    prisma.product.findMany({ where: { isPublished: true }, select: { slug: true } }),
    prisma.category.findMany({ select: { slug: true } }),
    prisma.profession.findMany({ select: { slug: true } }),
  ]);

  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/corporate");
  revalidatePath("/sitemap.xml");

  for (const p of products) revalidatePath(`/bijoux/${p.slug}`);
  for (const c of categories) revalidatePath(`/categories/${c.slug}`);
  for (const m of professions) revalidatePath(`/metiers/${m.slug}`);

  return NextResponse.json({
    ok: true,
    revalidatedCount: products.length + categories.length + professions.length + 4,
    timestamp: new Date().toISOString(),
  });
}

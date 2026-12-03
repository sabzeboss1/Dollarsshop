import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { adminProductSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

function revalidateCatalog(slug?: string) {
  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/bijoux/${slug}`);
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      profession: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const body = await request.json();
    const parsed = adminProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Champs invalides." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const cleanSlug = slugify(d.slug || d.name);

    const product = await prisma.product.create({
      data: {
        name: d.name,
        slug: cleanSlug,
        sku: d.sku,
        badge: d.badge || null,
        material: d.material,
        shortDesc: d.shortDesc,
        description: d.description,
        priceXaf: d.priceXaf,
        stockQty: d.stockQty,
        stockLabel: d.stockLabel,
        isNew: d.isNew,
        isFeatured: d.isFeatured,
        isCustomizable: d.isCustomizable,
        isPublished: d.isPublished,
        metalColors: d.metalColors,
        availableSizes: d.availableSizes,
        materialOptions: d.materialOptions,
        categoryId: d.categoryId,
        professionId: d.professionId || null,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
        images: {
          create: d.images.map((img, idx) => ({
            url: img.url,
            alt: img.alt,
            sortOrder: idx,
          })),
        },
      },
      include: { images: true },
    });

    revalidateCatalog(product.slug);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err: unknown) {
    const message =
      err instanceof Error && err.message.includes("Unique constraint")
        ? "Ce slug ou ce code SKU existe déjà."
        : "Impossible de créer ce bijou.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

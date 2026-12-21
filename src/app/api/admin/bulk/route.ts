import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission, type AdminPermission } from "@/server/core/rbac";

const bulkSchema = z.object({
  entity: z.enum([
    "categories",
    "professions",
    "corporateCategories",
    "corporateSamples",
    "reviews",
    "orders",
    "quotes",
    "professionOrders",
    "smsMessages",
    "payments",
    "contactMessages",
  ]),
  ids: z.array(z.string().min(1)).min(1, "Sélectionnez au moins un élément.").max(200),
});

const PERMISSION_MAP: Record<z.infer<typeof bulkSchema>["entity"], AdminPermission> = {
  categories: "CATALOG_MANAGE",
  professions: "CATALOG_MANAGE",
  corporateCategories: "B2B_MANAGE",
  corporateSamples: "B2B_MANAGE",
  reviews: "CATALOG_MANAGE",
  orders: "ORDERS_MANAGE",
  quotes: "B2B_MANAGE",
  professionOrders: "ORDERS_MANAGE",
  smsMessages: "ORDERS_MANAGE",
  payments: "PAYMENTS_VERIFY",
  contactMessages: "ORDERS_MANAGE",
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = bulkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Requête invalide." },
        { status: 400 }
      );
    }

    const { entity, ids } = parsed.data;
    await requireAdminPermission(PERMISSION_MAP[entity]);

    let deletedCount = 0;
    let skippedCount = 0;

    switch (entity) {
      case "categories": {
        const withProducts = await prisma.product.findMany({
          where: { categoryId: { in: ids } },
          select: { categoryId: true },
          distinct: ["categoryId"],
        });
        const blocked = new Set(withProducts.map((p) => p.categoryId));
        const deletable = ids.filter((id) => !blocked.has(id));
        skippedCount = ids.length - deletable.length;
        if (deletable.length > 0) {
          const res = await prisma.category.deleteMany({ where: { id: { in: deletable } } });
          deletedCount = res.count;
        }
        revalidatePath("/");
        revalidatePath("/catalogue");
        revalidatePath("/admin/categories");
        break;
      }

      case "professions": {
        const res = await prisma.profession.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/");
        revalidatePath("/admin/metiers");
        break;
      }

      case "corporateCategories": {
        const res = await prisma.corporateCategory.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/");
        revalidatePath("/corporate");
        revalidatePath("/admin/corporate");
        break;
      }

      case "corporateSamples": {
        const res = await prisma.corporateSample.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/corporate");
        revalidatePath("/corporate/[slug]", "page");
        revalidatePath("/admin/corporate");
        break;
      }

      case "reviews": {
        const res = await prisma.review.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/admin/avis");
        break;
      }

      case "orders": {
        const res = await prisma.order.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/admin/commandes");
        revalidatePath("/admin");
        break;
      }

      case "quotes": {
        const res = await prisma.quoteRequest.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/admin/devis");
        revalidatePath("/admin");
        break;
      }

      case "professionOrders": {
        const res = await prisma.professionOrder.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/admin/dossiers-metiers");
        revalidatePath("/admin");
        break;
      }

      case "smsMessages": {
        const res = await prisma.smsMessage.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/admin/sms");
        break;
      }

      case "payments": {
        const res = await prisma.payment.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/admin/paiements");
        revalidatePath("/admin");
        break;
      }

      case "contactMessages": {
        const res = await prisma.contactMessage.deleteMany({ where: { id: { in: ids } } });
        deletedCount = res.count;
        revalidatePath("/admin/messages");
        revalidatePath("/admin");
        break;
      }
    }

    const message =
      skippedCount > 0
        ? `${deletedCount} élément(s) supprimé(s). ${skippedCount} conservé(s) car encore lié(s) à des bijoux.`
        : `${deletedCount} élément(s) supprimé(s) définitivement.`;

    return NextResponse.json({ ok: true, deletedCount, skippedCount, message });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Impossible de supprimer ces éléments en masse." },
      { status: 500 }
    );
  }
}

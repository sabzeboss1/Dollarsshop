import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";

const bulkProductSchema = z.object({
  action: z.enum(["DELETE", "PUBLISH", "UNPUBLISH"]),
  ids: z.array(z.string().min(1)).min(1, "Sélectionnez au moins un bijou.").max(200),
});

function revalidateStorePaths() {
  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin/bijoux");
  revalidatePath("/admin/seo");
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminPermission("CATALOG_MANAGE");
    const body = await request.json();
    const parsed = bulkProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Requête invalide." },
        { status: 400 }
      );
    }

    const { action, ids } = parsed.data;

    if (action === "PUBLISH" || action === "UNPUBLISH") {
      const result = await prisma.product.updateMany({
        where: { id: { in: ids } },
        data: { isPublished: action === "PUBLISH" },
      });
      revalidateStorePaths();
      return NextResponse.json({
        ok: true,
        affectedCount: result.count,
        message:
          action === "PUBLISH"
            ? `${result.count} bijou(x) publié(s) et indexé(s).`
            : `${result.count} bijou(x) passé(s) en brouillon.`,
      });
    }

    // DELETE: safely exclude products referenced by existing orderItems
    const linkedItems = await prisma.orderItem.findMany({
      where: { productId: { in: ids } },
      select: { productId: true },
      distinct: ["productId"],
    });
    const linkedSet = new Set(linkedItems.map((i) => i.productId));
    const deletableIds = ids.filter((id) => !linkedSet.has(id));
    const skippedCount = ids.length - deletableIds.length;

    let deletedCount = 0;
    if (deletableIds.length > 0) {
      const deleted = await prisma.product.deleteMany({
        where: { id: { in: deletableIds } },
      });
      deletedCount = deleted.count;
    }

    revalidateStorePaths();

    const message =
      skippedCount > 0
        ? `${deletedCount} bijou(x) supprimé(s). ${skippedCount} bijou(x) lié(s) à des commandes existantes ont été conservé(s) (passez-les en brouillon).`
        : `${deletedCount} bijou(x) supprimé(s) définitivement.`;

    return NextResponse.json({
      ok: true,
      deletedCount,
      skippedCount,
      message,
    });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Impossible d'exécuter cette action en masse." },
      { status: 500 }
    );
  }
}

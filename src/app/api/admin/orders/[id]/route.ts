import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

const VALID_STATUSES = [
  "NOUVEAU",
  "CONFIRME",
  "EN_PREPARATION",
  "EN_LIVRAISON",
  "LIVRE",
  "RETOURNE",
  "ANNULE",
] as const;

const VALID_PAYMENT_STATUSES = [
  "A_ENCAISSER",
  "ACOMPTE_RECU",
  "ENCAISSE_LIVREUR",
  "VERSE_CAISSE",
  "REMBOURSE",
] as const;

const RESTOCK_STATUSES = new Set(["ANNULE", "RETOURNE"]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { id } = await context.params;
  const body = await request.json();
  const {
    status,
    paymentStatus,
    collectedMethod,
    amountPaidXaf,
    courierName,
    courierPhone,
    returnReason,
  } = body;

  if (status && !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Statut de commande invalide." }, { status: 400 });
  }
  if (paymentStatus && !VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
    return NextResponse.json({ error: "Statut d'encaissement invalide." }, { status: 400 });
  }

  const order = await prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) throw new Error("NOT_FOUND");

    if (status && status !== existing.status) {
      const wasRestocked = RESTOCK_STATUSES.has(existing.status);
      const willRestock = RESTOCK_STATUSES.has(status);

      if (!wasRestocked && willRestock) {
        for (const item of existing.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stockQty: { increment: item.quantity } },
          });
        }
      } else if (wasRestocked && !willRestock) {
        for (const item of existing.items) {
          await tx.product.updateMany({
            where: { id: item.productId, stockQty: { gte: item.quantity } },
            data: { stockQty: { decrement: item.quantity } },
          });
        }
      }
    }

    return tx.order.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(paymentStatus ? { paymentStatus } : {}),
        ...(typeof collectedMethod === "string" ? { collectedMethod: collectedMethod || null } : {}),
        ...(typeof amountPaidXaf === "number" ? { amountPaidXaf: Math.max(0, amountPaidXaf) } : {}),
        ...(typeof courierName === "string" ? { courierName: courierName || null } : {}),
        ...(typeof courierPhone === "string" ? { courierPhone: courierPhone || null } : {}),
        ...(typeof returnReason === "string" ? { returnReason: returnReason || null } : {}),
      },
    });
  });

  await recordAuditLog({
    session,
    action: "MISE_A_JOUR_COMMANDE",
    targetType: "ORDER",
    targetRef: order.reference,
    details: [
      status ? `Statut=${status}` : "",
      paymentStatus ? `Encaissement=${paymentStatus}` : "",
      courierName ? `Livreur=${courierName}` : "",
    ]
      .filter(Boolean)
      .join(" | "),
  });

  revalidatePath("/");
  revalidatePath("/catalogue");
  return NextResponse.json({ order });
}

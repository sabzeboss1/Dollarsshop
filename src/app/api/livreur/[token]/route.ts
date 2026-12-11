import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { queueOrderStatusSms } from "@/server/modules/notifications/sms.service";

const courierUpdateSchema = z.object({
  action: z.enum(["LIVRE", "RETOURNE"]),
  collectedAmountXaf: z.coerce.number().int().min(0).max(50000000).optional().default(0),
  collectedMethod: z.string().trim().max(40).optional().default("ESPECES"),
  returnReason: z.string().trim().max(250).optional().or(z.literal("")),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const order = await prisma.order.findUnique({
    where: { courierToken: token },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "Lien livreur invalide." }, { status: 404 });
  }

  const body = await request.json();
  const parsed = courierUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  }

  const d = parsed.data;
  if (d.action === "LIVRE") {
    const nextPaid = Math.min(order.totalXaf, order.amountPaidXaf + d.collectedAmountXaf);
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: "LIVRE",
        amountPaidXaf: nextPaid,
        collectedMethod: d.collectedMethod,
        paymentStatus: d.collectedAmountXaf > 0 ? "ENCAISSE_LIVREUR" : order.paymentStatus,
      },
    });
    await queueOrderStatusSms({
      phone: order.customerPhone,
      customerName: order.customerName,
      reference: order.reference,
      status: "LIVRE",
    });
  } else {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "RETOURNE",
          returnReason: d.returnReason || "Client injoignable / retour livreur",
        },
      });
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQty: { increment: item.quantity } },
        });
      }
    });
  }

  return NextResponse.json({ ok: true, status: d.action });
}

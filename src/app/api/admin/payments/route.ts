import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";
import { expireOverdueUnpaidOrders } from "@/server/modules/payments/payment.service";

export async function GET() {
  try {
    await requireAdminPermission("PAYMENTS_VERIFY");
    const payments = await prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
    });
    return NextResponse.json({ payments });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminPermission("PAYMENTS_VERIFY");
    const body = await request.json().catch(() => ({}));
    if (body.action === "EXPIRE_OVERDUE") {
      const expiredCount = await expireOverdueUnpaidOrders();
      return NextResponse.json({ expiredCount });
    }
    return NextResponse.json({ error: "Action non reconnue." }, { status: 400 });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

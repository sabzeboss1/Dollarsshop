import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";
import { verifyManualPayment } from "@/server/modules/payments/payment.service";

const verifySchema = z.object({
  decision: z.enum(["VALIDE", "REJETE"]),
  rejectionReason: z.string().trim().max(300).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminPermission("PAYMENTS_VERIFY");
    const { id } = await context.params;
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Décision invalide." }, { status: 400 });
    }

    const payment = await verifyManualPayment({
      paymentId: id,
      decision: parsed.data.decision,
      rejectionReason: parsed.data.rejectionReason,
      session,
    });

    return NextResponse.json({ payment });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("PATCH /api/admin/payments/[id] error:", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

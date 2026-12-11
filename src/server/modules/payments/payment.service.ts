import type {
  PaymentRecordMethod,
  PaymentRecordStatus,
  PaymentRecordType,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateReference } from "@/lib/utils";
import { ConflictError, DomainError, NotFoundError } from "@/server/core/errors";
import { queueSms } from "@/server/modules/notifications/sms.service";
import { recordAuditLog } from "@/lib/audit";
import type { AdminSessionPayload } from "@/lib/auth";

export interface PaymentTargetSummary {
  kind: "ORDER" | "QUOTE" | "PROFESSION";
  id: string;
  reference: string;
  customerName: string;
  customerPhone: string;
  totalXaf: number;
  amountPaidXaf: number;
  amountDueXaf: number;
  suggestedDepositXaf: number;
  description: string;
  payments: {
    id: string;
    reference: string;
    method: PaymentRecordMethod;
    type: PaymentRecordType;
    status: PaymentRecordStatus;
    amountXaf: number;
    transactionRef: string | null;
    proofUrl: string | null;
    rejectionReason: string | null;
    expiresAt: string | null;
    createdAt: string;
  }[];
}

export async function resolvePaymentTarget(
  targetReference: string
): Promise<PaymentTargetSummary | null> {
  const ref = targetReference.trim().toUpperCase();
  if (!ref) return null;

  const order = await prisma.order.findUnique({
    where: { reference: ref },
    include: {
      items: { select: { productName: true, engravingText: true, quantity: true } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (order) {
    const setting = await prisma.storeSetting
      .findUnique({ where: { id: "default" } })
      .catch(() => null);
    const hasEngraving = order.items.some((i) => Boolean(i.engravingText?.trim()));
    const depositPct = setting?.engravingDepositPercent ?? 50;
    const remaining = Math.max(0, order.totalXaf - order.amountPaidXaf);
    const suggestedDeposit =
      hasEngraving && order.amountPaidXaf === 0
        ? Math.round((order.totalXaf * depositPct) / 100)
        : remaining;

    return {
      kind: "ORDER",
      id: order.id,
      reference: order.reference,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      totalXaf: order.totalXaf,
      amountPaidXaf: order.amountPaidXaf,
      amountDueXaf: remaining,
      suggestedDepositXaf: suggestedDeposit,
      description: order.items.map((i) => `${i.quantity}x ${i.productName}`).join(", "),
      payments: order.payments.map((p) => ({
        id: p.id,
        reference: p.reference,
        method: p.method,
        type: p.type,
        status: p.status,
        amountXaf: p.amountXaf,
        transactionRef: p.transactionRef,
        proofUrl: p.proofUrl,
        rejectionReason: p.rejectionReason,
        expiresAt: p.expiresAt?.toISOString() ?? null,
        createdAt: p.createdAt.toISOString(),
      })),
    };
  }

  const quote = await prisma.quoteRequest.findUnique({
    where: { reference: ref },
    include: {
      sample: { select: { title: true, samplePriceXaf: true } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (quote) {
    const total =
      quote.quotedTotalXaf > 0
        ? quote.quotedTotalXaf
        : quote.sample?.samplePriceXaf || 0;
    const remaining = Math.max(0, total - quote.depositPaidXaf);
    const depositReq =
      quote.requestType === "ECHANTILLON"
        ? remaining
        : quote.depositPaidXaf === 0 && total > 0
        ? Math.round((total * (quote.depositPercent || 50)) / 100)
        : remaining;

    return {
      kind: "QUOTE",
      id: quote.id,
      reference: quote.reference,
      customerName: `${quote.companyName} (${quote.contactName})`,
      customerPhone: quote.phone,
      totalXaf: total,
      amountPaidXaf: quote.depositPaidXaf,
      amountDueXaf: remaining,
      suggestedDepositXaf: depositReq,
      description: quote.sample?.title || quote.corporateCategory,
      payments: quote.payments.map((p) => ({
        id: p.id,
        reference: p.reference,
        method: p.method,
        type: p.type,
        status: p.status,
        amountXaf: p.amountXaf,
        transactionRef: p.transactionRef,
        proofUrl: p.proofUrl,
        rejectionReason: p.rejectionReason,
        expiresAt: p.expiresAt?.toISOString() ?? null,
        createdAt: p.createdAt.toISOString(),
      })),
    };
  }

  const prof = await prisma.professionOrder.findUnique({
    where: { reference: ref },
    include: { payments: { orderBy: { createdAt: "desc" } } },
  });

  if (prof) {
    const total = prof.agreedTotalXaf > 0 ? prof.agreedTotalXaf : prof.basePriceXaf * prof.quantity;
    const remaining = Math.max(0, total - prof.depositPaidXaf);
    const suggestedDeposit =
      prof.depositPaidXaf === 0 && total > 0 ? Math.round(total * 0.5) : remaining;

    return {
      kind: "PROFESSION",
      id: prof.id,
      reference: prof.reference,
      customerName: prof.customerName,
      customerPhone: prof.customerPhone,
      totalXaf: total,
      amountPaidXaf: prof.depositPaidXaf,
      amountDueXaf: remaining,
      suggestedDepositXaf: suggestedDeposit,
      description: `${prof.quantity}x ${prof.productName} (${prof.professionName})`,
      payments: prof.payments.map((p) => ({
        id: p.id,
        reference: p.reference,
        method: p.method,
        type: p.type,
        status: p.status,
        amountXaf: p.amountXaf,
        transactionRef: p.transactionRef,
        proofUrl: p.proofUrl,
        rejectionReason: p.rejectionReason,
        expiresAt: p.expiresAt?.toISOString() ?? null,
        createdAt: p.createdAt.toISOString(),
      })),
    };
  }

  return null;
}

export async function submitManualPaymentProof(input: {
  targetReference: string;
  method: "OM_MANUEL" | "MOMO_MANUEL" | "VIREMENT";
  type: PaymentRecordType;
  amountXaf: number;
  transactionRef?: string;
  proofUrl?: string;
  payerPhone?: string;
}) {
  const target = await resolvePaymentTarget(input.targetReference);
  if (!target) {
    throw new NotFoundError("Référence de commande ou de dossier introuvable.");
  }

  const cleanTxRef = input.transactionRef?.trim().toUpperCase() || null;
  const cleanProofUrl = input.proofUrl?.trim() || null;

  if (!cleanTxRef && !cleanProofUrl) {
    throw new DomainError(
      "Veuillez renseigner l'ID de transaction Mobile Money ou importer la capture du reçu."
    );
  }

  if (cleanTxRef) {
    const duplicate = await prisma.payment.findUnique({
      where: { transactionRef: cleanTxRef },
      select: { id: true, targetReference: true },
    });
    if (duplicate) {
      throw new ConflictError(
        `Cet identifiant de transaction (${cleanTxRef}) a déjà été enregistré sur la plateforme.`
      );
    }
  }

  const setting = await prisma.storeSetting
    .findUnique({ where: { id: "default" }, select: { paymentExpiryHours: true } })
    .catch(() => null);
  const expiryHours = setting?.paymentExpiryHours ?? 24;
  const expiresAt = new Date(Date.now() + expiryHours * 3600 * 1000);

  const payment = await prisma.payment.create({
    data: {
      reference: generateReference("PAY"),
      targetReference: target.reference,
      method: input.method,
      type: input.type,
      status: "EN_VERIFICATION",
      amountXaf: Math.max(100, Math.round(input.amountXaf)),
      declaredAmountXaf: Math.max(100, Math.round(input.amountXaf)),
      transactionRef: cleanTxRef,
      proofUrl: cleanProofUrl,
      payerPhone: input.payerPhone?.trim() || target.customerPhone,
      expiresAt,
      ...(target.kind === "ORDER" ? { orderId: target.id } : {}),
      ...(target.kind === "QUOTE" ? { quoteRequestId: target.id } : {}),
      ...(target.kind === "PROFESSION" ? { professionOrderId: target.id } : {}),
    },
  });

  if (target.kind === "ORDER") {
    await prisma.order.update({
      where: { id: target.id },
      data: {
        paymentMethod: input.method === "VIREMENT" ? "VIREMENT" : "MOBILE_MONEY",
      },
    });
  }

  return payment;
}

export async function verifyManualPayment(params: {
  paymentId: string;
  decision: "VALIDE" | "REJETE";
  rejectionReason?: string;
  session: AdminSessionPayload;
}) {
  const payment = await prisma.payment.findUnique({
    where: { id: params.paymentId },
    include: {
      order: true,
      quoteRequest: true,
      professionOrder: true,
    },
  });

  if (!payment) {
    throw new NotFoundError("Paiement introuvable.");
  }
  if (payment.status === "VALIDE") {
    throw new DomainError("Ce paiement a déjà été validé.");
  }

  const now = new Date();

  const updated = await prisma.$transaction(async (tx) => {
    const p = await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: params.decision,
        rejectionReason:
          params.decision === "REJETE"
            ? params.rejectionReason?.trim() || "Transaction introuvable ou montant incorrect."
            : null,
        verifiedBy: params.session.name,
        verifiedAt: now,
      },
    });

    if (params.decision === "VALIDE") {
      if (payment.orderId && payment.order) {
        const nextPaid = payment.order.amountPaidXaf + payment.amountXaf;
        const isFull = nextPaid >= payment.order.totalXaf;
        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            amountPaidXaf: nextPaid,
            paymentStatus: isFull ? "VERSE_CAISSE" : "ACOMPTE_RECU",
            collectedMethod: payment.method,
            status: payment.order.status === "NOUVEAU" ? "CONFIRME" : payment.order.status,
            paymentExpiresAt: null,
          },
        });
      } else if (payment.quoteRequestId && payment.quoteRequest) {
        const nextDeposit = payment.quoteRequest.depositPaidXaf + payment.amountXaf;
        await tx.quoteRequest.update({
          where: { id: payment.quoteRequestId },
          data: {
            depositPaidXaf: nextDeposit,
            status:
              payment.quoteRequest.requestType === "ECHANTILLON"
                ? "ECHANTILLON_EN_COURS"
                : "VALIDE",
          },
        });
      } else if (payment.professionOrderId && payment.professionOrder) {
        const nextDeposit = payment.professionOrder.depositPaidXaf + payment.amountXaf;
        await tx.professionOrder.update({
          where: { id: payment.professionOrderId },
          data: {
            depositPaidXaf: nextDeposit,
          },
        });
      }
    }

    return p;
  });

  // Queue customer SMS notification
  const phone =
    payment.payerPhone ||
    payment.order?.customerPhone ||
    payment.quoteRequest?.phone ||
    payment.professionOrder?.customerPhone;

  if (phone) {
    if (params.decision === "VALIDE") {
      await queueSms({
        phone,
        category: "PAIEMENT",
        targetReference: payment.targetReference,
        body: `Dollars Bijoux : Votre paiement de ${payment.amountXaf.toLocaleString("fr-FR")} FCFA (${payment.targetReference}) est validé ! Votre commande passe en traitement atelier.`,
      });
    } else {
      await queueSms({
        phone,
        category: "PAIEMENT",
        targetReference: payment.targetReference,
        body: `Dollars Bijoux : Votre justificatif pour ${payment.targetReference} n'a pas pu être validé (${updated.rejectionReason}). Vérifiez votre référence sur notre site.`,
      });
    }
  }

  await recordAuditLog({
    session: params.session,
    action: params.decision === "VALIDE" ? "APPROVE_PAYMENT" : "REJECT_PAYMENT",
    targetType: "Payment",
    targetRef: payment.reference,
    details: `${payment.targetReference} | ${payment.amountXaf} FCFA | ${payment.method} | Tx: ${payment.transactionRef || "capture"}`,
  });

  return updated;
}

/**
 * Auto-expires unpaid orders whose paymentExpiresAt has passed and restores reserved stock.
 */
export async function expireOverdueUnpaidOrders() {
  const now = new Date();
  const overdue = await prisma.order.findMany({
    where: {
      status: "NOUVEAU",
      paymentStatus: "A_ENCAISSER",
      paymentExpiresAt: { lt: now },
      payments: { none: { status: { in: ["EN_VERIFICATION", "VALIDE"] } } },
    },
    include: { items: true },
  });

  let expiredCount = 0;
  for (const order of overdue) {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: "ANNULE",
          notes: `${order.notes ? `${order.notes}\n` : ""}[Auto] Annulée après expiration du délai de paiement.`,
        },
      });
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQty: { increment: item.quantity } },
        });
      }
      await tx.payment.updateMany({
        where: { orderId: order.id, status: "EN_ATTENTE" },
        data: { status: "EXPIRE" },
      });
    });
    expiredCount += 1;
  }

  return expiredCount;
}

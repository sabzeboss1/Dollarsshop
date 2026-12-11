import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getStoreConfig } from "@/lib/settings";
import { DomainError } from "@/server/core/errors";
import {
  resolvePaymentTarget,
  submitManualPaymentProof,
} from "@/server/modules/payments/payment.service";

const submitPaymentSchema = z.object({
  targetReference: z.string().trim().min(3).max(60),
  method: z.enum(["OM_MANUEL", "MOMO_MANUEL", "VIREMENT"]),
  type: z.enum(["TOTAL", "ACOMPTE", "SOLDE", "ECHANTILLON"]).default("TOTAL"),
  amountXaf: z.coerce.number().int().min(100).max(500000000),
  transactionRef: z.string().trim().max(120).optional().or(z.literal("")),
  proofUrl: z.string().trim().max(500).optional().or(z.literal("")),
  payerPhone: z.string().trim().max(40).optional().or(z.literal("")),
});

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref") || "";
  if (!ref.trim()) {
    return NextResponse.json({ error: "Référence manquante." }, { status: 400 });
  }

  const [target, config] = await Promise.all([
    resolvePaymentTarget(ref),
    getStoreConfig(),
  ]);

  if (!target) {
    return NextResponse.json({ error: "Dossier ou commande introuvable." }, { status: 404 });
  }

  return NextResponse.json({
    target,
    paymentConfig: {
      omMerchantCode: config.omMerchantCode,
      omMerchantName: config.omMerchantName,
      omUssdTemplate: config.omUssdTemplate,
      momoMerchantCode: config.momoMerchantCode,
      momoMerchantName: config.momoMerchantName,
      momoUssdTemplate: config.momoUssdTemplate,
      paymentExpiryHours: config.paymentExpiryHours,
    },
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`pay-submit:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de tentatives. Veuillez patienter une minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = submitPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données de paiement invalides." },
        { status: 400 }
      );
    }

    const payment = await submitManualPaymentProof({
      targetReference: parsed.data.targetReference,
      method: parsed.data.method,
      type: parsed.data.type,
      amountXaf: parsed.data.amountXaf,
      transactionRef: parsed.data.transactionRef || undefined,
      proofUrl: parsed.data.proofUrl || undefined,
      payerPhone: parsed.data.payerPhone || undefined,
    });

    return NextResponse.json(
      {
        payment,
        message:
          "Justificatif enregistré ! Votre paiement est en cours de vérification par notre équipe.",
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("POST /api/payments error:", err);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre justificatif pour le moment." },
      { status: 500 }
    );
  }
}

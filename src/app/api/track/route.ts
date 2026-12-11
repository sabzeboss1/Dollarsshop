import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { formatShortFrDate } from "@/server/modules/delivery/delivery.service";

function lastFourDigits(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return digits.slice(-4);
}

function lastEightDigits(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return digits.slice(-8);
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`track:${ip}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de requêtes de suivi. Patientez quelques instants." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const reference = String(body.reference || "").trim().toUpperCase();
    const phoneDigits = String(body.phone || "").replace(/[^\d]/g, "");

    // Mode 1: Phone-only lookup when user forgot their reference (requires full 8+ digit phone)
    if (!reference && phoneDigits.length >= 8) {
      const targetLast8 = phoneDigits.slice(-8);
      const [orders, profOrders, quotes] = await Promise.all([
        prisma.order.findMany({
          where: { customerPhone: { contains: targetLast8.slice(-6) } },
          orderBy: { createdAt: "desc" },
          take: 15,
          select: {
            reference: true,
            customerPhone: true,
            status: true,
            totalXaf: true,
            amountPaidXaf: true,
            createdAt: true,
          },
        }),
        prisma.professionOrder.findMany({
          where: { customerPhone: { contains: targetLast8.slice(-6) } },
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            reference: true,
            customerPhone: true,
            status: true,
            productName: true,
            createdAt: true,
          },
        }),
        prisma.quoteRequest.findMany({
          where: { phone: { contains: targetLast8.slice(-6) } },
          orderBy: { createdAt: "desc" },
          take: 10,
          select: {
            reference: true,
            phone: true,
            status: true,
            companyName: true,
            createdAt: true,
          },
        }),
      ]);

      const matches = [
        ...orders
          .filter((o) => lastEightDigits(o.customerPhone) === targetLast8)
          .map((o) => ({
            kind: "ORDER" as const,
            reference: o.reference,
            status: o.status,
            label: `Commande ${o.totalXaf.toLocaleString("fr-FR")} FCFA`,
            createdAt: o.createdAt,
          })),
        ...profOrders
          .filter((p) => lastEightDigits(p.customerPhone) === targetLast8)
          .map((p) => ({
            kind: "PROFESSION" as const,
            reference: p.reference,
            status: p.status,
            label: p.productName,
            createdAt: p.createdAt,
          })),
        ...quotes
          .filter((q) => lastEightDigits(q.phone) === targetLast8)
          .map((q) => ({
            kind: "QUOTE" as const,
            reference: q.reference,
            status: q.status,
            label: q.companyName,
            createdAt: q.createdAt,
          })),
      ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      if (matches.length === 0) {
        return NextResponse.json(
          { error: "Aucune commande ou dossier associé à ce numéro de téléphone." },
          { status: 404 }
        );
      }

      return NextResponse.json({ kind: "LIST", matches });
    }

    if (!reference || phoneDigits.length < 4) {
      return NextResponse.json(
        {
          error:
            "Renseignez votre référence + 4 derniers chiffres du téléphone, OU votre numéro complet (8+ chiffres) pour retrouver vos commandes.",
        },
        { status: 400 }
      );
    }

    const inputLast4 = phoneDigits.slice(-4);

    if (reference.startsWith("CMD-")) {
      const order = await prisma.order.findUnique({
        where: { reference },
        include: {
          items: true,
          proofApprovals: { orderBy: { version: "desc" }, take: 1 },
        },
      });

      if (!order || lastFourDigits(order.customerPhone) !== inputLast4) {
        return NextResponse.json(
          { error: "Aucune commande trouvée avec cette référence et ce numéro de téléphone." },
          { status: 404 }
        );
      }

      const estimatedRange =
        order.estimatedDeliveryMin && order.estimatedDeliveryMax
          ? `entre le ${formatShortFrDate(order.estimatedDeliveryMin)} et le ${formatShortFrDate(
              order.estimatedDeliveryMax
            )}`
          : null;

      return NextResponse.json({
        kind: "ORDER",
        reference: order.reference,
        status: order.status,
        paymentStatus: order.paymentStatus,
        amountPaidXaf: order.amountPaidXaf,
        estimatedRange,
        proofToken: order.proofApprovals[0]?.token || null,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        customerName: order.customerName,
        deliveryCity: order.deliveryCity,
        subtotalXaf: order.subtotalXaf,
        deliveryFeeXaf: order.deliveryFeeXaf,
        totalXaf: order.totalXaf,
        items: order.items.map((it) => ({
          id: it.id,
          productName: it.productName,
          quantity: it.quantity,
          metalColor: it.metalColor,
          sizeSpec: it.sizeSpec,
          materialChoice: it.materialChoice,
          engravingText: it.engravingText,
          boxOption: it.boxOption,
        })),
      });
    }

    if (reference.startsWith("MET-")) {
      const profOrder = await prisma.professionOrder.findUnique({
        where: { reference },
        include: { proofApprovals: { orderBy: { version: "desc" }, take: 1 } },
      });
      if (!profOrder || lastFourDigits(profOrder.customerPhone) !== inputLast4) {
        return NextResponse.json(
          { error: "Aucun dossier Corps de Métier trouvé avec cette référence et ce téléphone." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        kind: "PROFESSION",
        reference: profOrder.reference,
        mode: profOrder.mode,
        status: profOrder.status,
        proofToken: profOrder.proofApprovals[0]?.token || null,
        rosterToken: profOrder.rosterToken,
        agreedTotalXaf: profOrder.agreedTotalXaf,
        depositPaidXaf: profOrder.depositPaidXaf,
        createdAt: profOrder.createdAt,
        updatedAt: profOrder.updatedAt,
        customerName: profOrder.customerName,
        professionName: profOrder.professionName,
        productName: profOrder.productName,
        quantity: profOrder.quantity,
        metalColor: profOrder.metalColor,
        materialChoice: profOrder.materialChoice,
        sizeSpec: profOrder.sizeSpec,
        emblemChoice: profOrder.emblemChoice,
        engravingSummary: [
          profOrder.titleOrGrade,
          profOrder.engravingName,
          profOrder.promotionYear,
        ]
          .filter(Boolean)
          .join(" • "),
        deliveryCity: profOrder.deliveryCity,
      });
    }

    const quote = await prisma.quoteRequest.findUnique({ where: { reference } });
    if (!quote || lastFourDigits(quote.phone) !== inputLast4) {
      return NextResponse.json(
        { error: "Aucun dossier trouvé avec cette référence et ce numéro de téléphone." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      kind: "QUOTE",
      reference: quote.reference,
      requestType: quote.requestType,
      sampleType: quote.sampleType,
      status: quote.status,
      quotedTotalXaf: quote.quotedTotalXaf,
      depositPaidXaf: quote.depositPaidXaf,
      createdAt: quote.createdAt,
      updatedAt: quote.updatedAt,
      companyName: quote.companyName,
      contactName: quote.contactName,
      corporateCategory: quote.corporateCategory,
      estimatedQty: quote.estimatedQty,
      deliveryCity: quote.deliveryCity,
    });
  } catch {
    return NextResponse.json({ error: "Erreur lors de la recherche." }, { status: 500 });
  }
}

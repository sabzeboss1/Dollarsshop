import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

function lastFourDigits(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return digits.slice(-4);
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`track:${ip}`, 20, 60_000);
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

    if (!reference || phoneDigits.length < 4) {
      return NextResponse.json(
        { error: "Veuillez renseigner votre référence et les 4 derniers chiffres de votre téléphone." },
        { status: 400 }
      );
    }

    const inputLast4 = phoneDigits.slice(-4);

    if (reference.startsWith("CMD-")) {
      const order = await prisma.order.findUnique({
        where: { reference },
        include: { items: true },
      });

      if (!order || lastFourDigits(order.customerPhone) !== inputLast4) {
        return NextResponse.json(
          { error: "Aucune commande trouvée avec cette référence et ce numéro de téléphone." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        kind: "ORDER",
        reference: order.reference,
        status: order.status,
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
      const profOrder = await prisma.professionOrder.findUnique({ where: { reference } });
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

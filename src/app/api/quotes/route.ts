import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createQuoteSchema } from "@/lib/validators";
import { generateReference } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getStoreConfig } from "@/lib/settings";
import { notifyNewQuote } from "@/lib/mail";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`quote:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Trop de demandes envoyées. Veuillez patienter une minute." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createQuoteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Formulaire incomplet ou invalide." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const prefix = data.requestType === "ECHANTILLON" ? "ECH" : "DEV";
    const reference = generateReference(prefix);

    const quote = await prisma.quoteRequest.create({
      data: {
        reference,
        requestType: data.requestType,
        sampleType: data.requestType === "DEVIS" ? null : data.sampleType || "GENERIQUE",
        companyName: data.companyName,
        contactName: data.contactName,
        email: data.email,
        phone: data.phone,
        corporateCategory: data.corporateCategory,
        selectedItems: data.selectedItems && data.selectedItems.length > 0 ? data.selectedItems : undefined,
        professionSlug: data.professionSlug || null,
        estimatedQty: data.estimatedQty,
        targetDate: data.targetDate || null,
        meetingSlot: data.meetingSlot || null,
        deliveryCity: data.deliveryCity || null,
        deliveryAddress: data.deliveryAddress || null,
        details: data.details,
        logoFileUrl: data.logoFileUrl || null,
      },
    });

    const config = await getStoreConfig();
    await notifyNewQuote({
      adminEmail: config.contactEmail,
      reference: quote.reference,
      requestType: quote.requestType,
      companyName: quote.companyName,
      contactName: quote.contactName,
      email: quote.email,
      phone: quote.phone,
      corporateCategory: quote.corporateCategory,
      estimatedQty: quote.estimatedQty,
    });

    return NextResponse.json({ quote }, { status: 201 });
  } catch (err) {
    console.error("POST /api/quotes error:", err);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre demande pour le moment." },
      { status: 500 }
    );
  }
}

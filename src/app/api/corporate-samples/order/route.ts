import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateReference } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { queueSms } from "@/server/modules/notifications/sms.service";

const orderSampleSchema = z.object({
  sampleId: z.string().min(1),
  companyName: z.string().trim().min(2, "Indiquez le nom de votre structure.").max(150),
  contactName: z.string().trim().min(2, "Indiquez votre nom.").max(120),
  email: z.string().trim().email("E-mail invalide."),
  phone: z.string().trim().min(6, "Téléphone invalide.").max(40),
  deliveryCity: z.string().trim().min(2, "Ville requise.").max(80),
  deliveryAddress: z.string().trim().min(3, "Adresse requise.").max(250),
  logoFileUrl: z.string().trim().max(500).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`corp-sample:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Trop de requêtes. Patientez." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = orderSampleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Formulaire incomplet." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const sample = await prisma.corporateSample.findUnique({
      where: { id: d.sampleId, isPublished: true },
    });
    if (!sample) {
      return NextResponse.json({ error: "Échantillon introuvable." }, { status: 404 });
    }

    const reference = generateReference("ECH");
    const quote = await prisma.quoteRequest.create({
      data: {
        reference,
        requestType: "ECHANTILLON",
        sampleType: d.logoFileUrl ? "PROTOTYPE_LOGO" : "GENERIQUE",
        sampleId: sample.id,
        companyName: d.companyName,
        contactName: d.contactName,
        email: d.email,
        phone: d.phone,
        corporateCategory: sample.categoryLabel,
        estimatedQty: 1,
        quotedTotalXaf: sample.samplePriceXaf,
        depositPercent: 100,
        quoteLines: [
          {
            description: `Échantillon : ${sample.title}${sample.isDeductible ? " (déductible de la commande série)" : ""}`,
            quantity: 1,
            unitPriceXaf: sample.samplePriceXaf,
          },
        ],
        deliveryCity: d.deliveryCity,
        deliveryAddress: d.deliveryAddress,
        logoFileUrl: d.logoFileUrl || null,
        details: d.notes || `Commande directe d'échantillon : ${sample.title}`,
      },
    });

    await queueSms({
      phone: quote.phone,
      category: "PAIEMENT",
      targetReference: quote.reference,
      body: `DB Industrie : Votre commande d'échantillon ${quote.reference} (${sample.samplePriceXaf.toLocaleString("fr-FR")} FCFA) est enregistrée. Finalisez le paiement en ligne pour lancer l'expédition.`,
    });

    return NextResponse.json({ quote }, { status: 201 });
  } catch (err) {
    console.error("POST /api/corporate-samples/order error:", err);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre commande d'échantillon." },
      { status: 500 }
    );
  }
}

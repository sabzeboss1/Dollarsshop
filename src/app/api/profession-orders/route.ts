import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createProfessionOrderSchema } from "@/lib/validators";
import { generateReference } from "@/lib/utils";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getStoreConfig } from "@/lib/settings";
import { notifyNewProfessionOrder } from "@/lib/mail";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`prof-order:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Trop de demandes envoyées. Veuillez patienter une minute." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createProfessionOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dossier incomplet ou invalide." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const reference = generateReference("MET");
    const rosterToken = crypto.randomBytes(12).toString("hex");

    const order = await prisma.professionOrder.create({
      data: {
        reference,
        rosterToken,
        mode: d.mode,
        professionSlug: d.professionSlug,
        professionName: d.professionName,
        productId: d.productId || null,
        productName: d.productName,
        productSku: d.productSku || null,
        basePriceXaf: d.basePriceXaf,
        agreedTotalXaf: d.mode === "INDIVIDUEL" ? d.basePriceXaf * d.quantity : 0,
        quantity: d.quantity,
        metalColor: d.metalColor,
        sizeSpec: d.sizeSpec,
        materialChoice: d.materialChoice,
        emblemChoice: d.emblemChoice,
        titleOrGrade: d.titleOrGrade || null,
        engravingName: d.engravingName || null,
        promotionYear: d.promotionYear || null,
        mottoOrOrderNumber: d.mottoOrOrderNumber || null,
        crestFileUrl: d.crestFileUrl || null,
        wantWhatsappProof: d.wantWhatsappProof,
        wantPhysicalSample: d.wantPhysicalSample,
        customerName: d.customerName,
        customerPhone: d.customerPhone,
        customerEmail: d.customerEmail || null,
        organizationOrSchool: d.organizationOrSchool || null,
        deliveryCity: d.deliveryCity,
        deliveryAddress: d.deliveryAddress,
        notes: d.notes || null,
      },
    });

    const config = await getStoreConfig();
    const engravingSummary = [
      d.titleOrGrade,
      d.engravingName,
      d.promotionYear,
      d.mottoOrOrderNumber,
    ]
      .filter(Boolean)
      .join(" • ");

    await notifyNewProfessionOrder({
      adminEmail: config.contactEmail,
      reference: order.reference,
      mode: order.mode,
      professionName: order.professionName,
      productName: order.productName,
      quantity: order.quantity,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail,
      emblemChoice: order.emblemChoice,
      engravingSummary: engravingSummary || "Standard métier",
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("POST /api/profession-orders error:", err);
    return NextResponse.json(
      { error: "Impossible d'enregistrer votre dossier sur mesure pour le moment." },
      { status: 500 }
    );
  }
}

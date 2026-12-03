import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createReviewSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`review:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop d'avis envoyés récemment. Veuillez patienter." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Avis invalide." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const product = await prisma.product.findUnique({
      where: { id: d.productId, isPublished: true },
      select: { id: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Bijou introuvable." }, { status: 404 });
    }

    const review = await prisma.review.create({
      data: {
        productId: d.productId,
        authorName: d.authorName,
        authorCity: d.authorCity || null,
        rating: d.rating,
        comment: d.comment,
        isApproved: false,
      },
    });

    return NextResponse.json(
      {
        review,
        message: "Merci ! Votre avis a bien été soumis et sera publié après validation atelier.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Impossible d'enregistrer votre avis." }, { status: 500 });
  }
}

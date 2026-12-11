import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";

const guideSchema = z.object({
  title: z.string().trim().min(3).max(140),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  videoUrl: z.string().trim().min(5).max(500),
  thumbnailUrl: z.string().trim().max(500).optional().or(z.literal("")),
  durationSec: z.coerce.number().int().min(5).max(1800).default(45),
  categoryHint: z.string().trim().max(80).optional().or(z.literal("")),
});

export async function GET() {
  try {
    await requireAdminPermission("CATALOG_MANAGE");
    const guides = await prisma.measurementGuide.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { products: true } } },
    });
    return NextResponse.json({ guides });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminPermission("CATALOG_MANAGE");
    const body = await request.json();
    const parsed = guideSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Guide vidéo invalide." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const guide = await prisma.measurementGuide.create({
      data: {
        title: d.title,
        slug: slugify(d.title),
        description: d.description || null,
        videoUrl: d.videoUrl,
        thumbnailUrl: d.thumbnailUrl || null,
        durationSec: d.durationSec,
        categoryHint: d.categoryHint || null,
      },
    });
    return NextResponse.json({ guide }, { status: 201 });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Impossible de créer ce guide vidéo." }, { status: 400 });
  }
}

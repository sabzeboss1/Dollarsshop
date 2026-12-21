import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { adminCorporateSampleSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";

export async function GET() {
  try {
    await requireAdminPermission("B2B_MANAGE");
    const samples = await prisma.corporateSample.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ samples });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminPermission("B2B_MANAGE");
    const body = await request.json();
    const parsed = adminCorporateSampleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Échantillon invalide." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const sample = await prisma.corporateSample.create({
      data: {
        ...d,
        slug: slugify(d.slug || d.title),
      },
    });
    revalidatePath("/corporate");
    revalidatePath("/corporate/[slug]", "page");
    return NextResponse.json({ sample }, { status: 201 });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Impossible de créer cet échantillon." }, { status: 400 });
  }
}

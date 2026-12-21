import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { adminCorporateSampleSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminPermission("B2B_MANAGE");
    const { id } = await params;
    const body = await request.json();
    const parsed = adminCorporateSampleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Échantillon invalide." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const sample = await prisma.corporateSample.update({
      where: { id },
      data: {
        ...d,
        slug: slugify(d.slug || d.title),
      },
    });
    revalidatePath("/corporate");
    revalidatePath("/corporate/[slug]", "page");
    return NextResponse.json({ sample });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Impossible de modifier cet échantillon." }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminPermission("B2B_MANAGE");
    const { id } = await params;
    await prisma.corporateSample.delete({ where: { id } });
    revalidatePath("/corporate");
    revalidatePath("/corporate/[slug]", "page");
    return NextResponse.json({ deleted: true });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Impossible de supprimer cet échantillon." }, { status: 400 });
  }
}

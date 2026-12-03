import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { id } = await context.params;
  const { isApproved } = await request.json();

  const review = await prisma.review.update({
    where: { id },
    data: { isApproved: Boolean(isApproved) },
    include: { product: { select: { slug: true } } },
  });

  revalidatePath(`/bijoux/${review.product.slug}`);
  return NextResponse.json({ review });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { id } = await context.params;
  const review = await prisma.review.delete({
    where: { id },
    include: { product: { select: { slug: true } } },
  });

  revalidatePath(`/bijoux/${review.product.slug}`);
  return NextResponse.json({ ok: true });
}

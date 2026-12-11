import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { DomainError } from "@/server/core/errors";
import { requireAdminPermission } from "@/server/core/rbac";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminPermission("REVIEWS_MANAGE");
    const { id } = await context.params;
    const body = await request.json();

    const review = await prisma.review.update({
      where: { id },
      data: {
        ...(typeof body.isApproved === "boolean" ? { isApproved: body.isApproved } : {}),
        ...(typeof body.isVerified === "boolean" ? { isVerified: body.isVerified } : {}),
        ...(typeof body.adminReply === "string"
          ? {
              adminReply: body.adminReply.trim() || null,
              adminRepliedAt: body.adminReply.trim() ? new Date() : null,
            }
          : {}),
      },
      include: { product: { select: { slug: true } } },
    });

    revalidatePath(`/bijoux/${review.product.slug}`);
    return NextResponse.json({ review });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminPermission("REVIEWS_MANAGE");
    const { id } = await context.params;
    const review = await prisma.review.delete({
      where: { id },
      include: { product: { select: { slug: true } } },
    });

    revalidatePath(`/bijoux/${review.product.slug}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof DomainError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

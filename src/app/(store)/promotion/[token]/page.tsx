import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PromotionRosterClient } from "@/components/store/PromotionRosterClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Liste de Promotion — Collecte des tailles & gravures",
  robots: {
    index: false,
    follow: false,
  },
};

function maskPhone(phone: string | null): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  if (trimmed.length <= 4) return "****";
  return `${trimmed.slice(0, 3)}***${trimmed.slice(-2)}`;
}

export default async function PromotionRosterPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!token || token.length < 10) notFound();

  const order = await prisma.professionOrder.findUnique({
    where: { rosterToken: token },
    include: {
      rosterMembers: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) notFound();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <PromotionRosterClient
        token={token}
        reference={order.reference}
        professionName={order.professionName}
        organizationOrSchool={order.organizationOrSchool}
        productName={order.productName}
        targetQty={order.quantity}
        metalColor={order.metalColor}
        materialChoice={order.materialChoice}
        emblemChoice={order.emblemChoice}
        promotionYear={order.promotionYear}
        status={order.status}
        initialMembers={order.rosterMembers.map((m) => ({
          id: m.id,
          memberName: m.memberName,
          titleOrGrade: m.titleOrGrade,
          sizeSpec: m.sizeSpec,
          engravingText: m.engravingText,
          maskedPhone: maskPhone(m.phone),
          depositPaid: m.depositPaid,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}

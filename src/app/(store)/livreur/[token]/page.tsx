import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CourierDeliveryClient } from "@/components/store/CourierDeliveryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fiche Livreur — Dollars Bijoux",
  robots: { index: false, follow: false },
};

export default async function CourierDeliveryPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const order = await prisma.order.findUnique({
    where: { courierToken: token },
    include: { items: { select: { productName: true, quantity: true } } },
  });

  if (!order) notFound();

  return (
    <div className="px-4 py-8">
      <CourierDeliveryClient
        token={token}
        reference={order.reference}
        customerName={order.customerName}
        customerPhone={order.customerPhone}
        deliveryCity={order.deliveryCity}
        deliveryAddress={order.deliveryAddress}
        totalXaf={order.totalXaf}
        amountPaidXaf={order.amountPaidXaf}
        status={order.status}
        items={order.items}
      />
    </div>
  );
}

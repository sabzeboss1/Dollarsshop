import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

function csvEscape(val: unknown): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET() {
  const session = await getAdminSession();
  if (!session) return new NextResponse("Non autorisé", { status: 401 });

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  const headers = [
    "Reference",
    "Date",
    "Canal",
    "Client",
    "Telephone",
    "Ville",
    "Statut_Livraison",
    "Statut_Encaissement",
    "Mode_Encaissement",
    "Sous_Total_FCFA",
    "Remise_FCFA",
    "Livraison_FCFA",
    "Total_FCFA",
    "Montant_Encaisse_FCFA",
    "Livreur",
    "Articles",
  ];

  const lines = [headers.join(";")];
  for (const o of orders) {
    const itemsStr = o.items
      .map((it) => `${it.quantity}x ${it.productName}${it.engravingText ? ` [Gravure:${it.engravingText}]` : ""}`)
      .join(" / ");
    lines.push(
      [
        csvEscape(o.reference),
        csvEscape(o.createdAt.toISOString().split("T")[0]),
        csvEscape(o.source),
        csvEscape(o.customerName),
        csvEscape(o.customerPhone),
        csvEscape(o.deliveryCity),
        csvEscape(o.status),
        csvEscape(o.paymentStatus),
        csvEscape(o.collectedMethod || ""),
        o.subtotalXaf,
        o.discountXaf,
        o.deliveryFeeXaf,
        o.totalXaf,
        o.amountPaidXaf,
        csvEscape(o.courierName || ""),
        csvEscape(itemsStr),
      ].join(";")
    );
  }

  const bom = "\uFEFF";
  return new NextResponse(bom + lines.join("\r\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="commandes-dollars-bijoux-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

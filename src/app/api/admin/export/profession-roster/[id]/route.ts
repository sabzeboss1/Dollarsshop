import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

function escapeCsvCell(val: string | number | null | undefined): string {
  const str = String(val ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { id } = await context.params;
  const order = await prisma.professionOrder.findUnique({
    where: { id },
    include: {
      rosterMembers: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Dossier introuvable." }, { status: 404 });
  }

  const headers = [
    "Numero",
    "Dossier",
    "Titre_Grade",
    "Nom_Membre",
    "Taille",
    "Texte_Gravure_Atelier",
    "Telephone",
    "Cotisation_Validee",
    "Date_Inscription",
  ];

  const rows = order.rosterMembers.map((m, idx) =>
    [
      idx + 1,
      order.reference,
      m.titleOrGrade || "",
      m.memberName,
      m.sizeSpec,
      m.engravingText,
      m.phone || "",
      m.depositPaid ? "OUI" : "NON",
      new Date(m.createdAt).toLocaleDateString("fr-FR"),
    ]
      .map(escapeCsvCell)
      .join(";")
  );

  const csvContent = "\uFEFF" + [headers.join(";"), ...rows].join("\r\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="liste-gravure-${order.reference}.csv"`,
    },
  });
}

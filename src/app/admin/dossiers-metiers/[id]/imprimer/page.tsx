import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStoreConfig } from "@/lib/settings";
import { formatXaf } from "@/lib/utils";
import { PrintTriggerButton } from "@/components/admin/PrintTriggerButton";

export const dynamic = "force-dynamic";

export default async function PrintProfessionOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, config] = await Promise.all([
    prisma.professionOrder.findUnique({ where: { id } }),
    getStoreConfig(),
  ]);

  if (!order) notFound();

  const engravingLines = [
    order.titleOrGrade && `Titre / Grade : ${order.titleOrGrade}`,
    order.engravingName && `Nom / Initiales : ${order.engravingName}`,
    order.promotionYear && `Promotion / Année : ${order.promotionYear}`,
    order.mottoOrOrderNumber && `N° d'ordre / Devise : ${order.mottoOrOrderNumber}`,
  ].filter(Boolean) as string[];

  return (
    <div className="max-w-3xl mx-auto">
      <PrintTriggerButton backHref="/admin/dossiers-metiers" />

      <div className="bg-white border border-gray-300 rounded-xl p-8 print:border-0 print:p-0 space-y-6 text-gray-900">
        <div className="flex items-start justify-between border-b-2 border-black pb-5">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#b58b38]">
              FICHE DE GRAVURE PROTOCOLAIRE • CORPS DE MÉTIER
            </p>
            <h1 className="font-serif-title text-2xl font-bold mt-1">{config.brandName}</h1>
            <p className="text-xs text-gray-600 mt-0.5">
              {config.atelierCity} • {config.contactPhone} • {config.contactEmail}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-base font-bold">{order.reference}</p>
            <p className="text-xs text-gray-600">
              Reçu le : {new Date(order.createdAt).toLocaleDateString("fr-FR")}
            </p>
            <p className="text-[11px] font-bold uppercase mt-1 px-2 py-0.5 border border-black inline-block rounded">
              {order.mode} • {order.quantity} PCS
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 text-xs bg-[#faf8f5] print:bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Demandeur / Représentant
            </p>
            <p className="font-bold text-sm">{order.customerName}</p>
            {order.organizationOrSchool && <p className="mt-0.5">{order.organizationOrSchool}</p>}
            <p>Tél. / WhatsApp : {order.customerPhone}</p>
            {order.customerEmail && <p>E-mail : {order.customerEmail}</p>}
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Corporation &amp; Remise
            </p>
            <p className="font-bold">{order.professionName}</p>
            <p className="mt-0.5">
              {order.deliveryCity} — {order.deliveryAddress}
            </p>
            {order.basePriceXaf > 0 && (
              <p className="mt-1">
                Base indicative : <strong>À partir de {formatXaf(order.basePriceXaf)} / pc</strong>
              </p>
            )}
          </div>
        </div>

        <div className="border border-gray-300 rounded-lg p-5 text-xs space-y-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
            Spécifications techniques de fabrication
          </p>
          <div className="grid grid-cols-2 gap-3">
            <p>
              <strong>Pièce :</strong> {order.productName} {order.productSku ? `(${order.productSku})` : ""}
            </p>
            <p>
              <strong>Quantité :</strong> {order.quantity} pièce(s)
            </p>
            <p>
              <strong>Coloration :</strong> {order.metalColor}
            </p>
            <p>
              <strong>Matière :</strong> {order.materialChoice}
            </p>
            <p>
              <strong>Taille :</strong> {order.sizeSpec}
            </p>
            <p>
              <strong>Emblème officiel :</strong> {order.emblemChoice}
            </p>
          </div>

          <div className="mt-3 p-3.5 border-2 border-black rounded bg-gray-50 space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Consignes exactes de gravure (Bon à Graver)
            </p>
            {engravingLines.length > 0 ? (
              engravingLines.map((line) => (
                <p key={line} className="font-serif-title text-sm font-bold">
                  {line}
                </p>
              ))
            ) : (
              <p className="text-xs italic text-gray-600">Emblème officiel uniquement.</p>
            )}
          </div>

          {order.notes && (
            <p className="pt-1 italic text-gray-700">Note client : {order.notes}</p>
          )}
          {order.adminNotes && (
            <p className="pt-1 text-gray-800">
              <strong>Notes atelier :</strong> {order.adminNotes}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-8 pt-6 text-xs text-gray-500">
          <div className="border-t border-gray-300 pt-2">Visa Maître Graveur Atelier</div>
          <div className="border-t border-gray-300 pt-2">Validation Bon à Graver / Réception Client</div>
        </div>
      </div>
    </div>
  );
}

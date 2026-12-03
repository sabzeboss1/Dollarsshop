import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStoreConfig } from "@/lib/settings";
import { formatXaf } from "@/lib/utils";
import { PrintTriggerButton } from "@/components/admin/PrintTriggerButton";

export const dynamic = "force-dynamic";

export default async function PrintOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, config] = await Promise.all([
    prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: { select: { sku: true } } },
        },
      },
    }),
    getStoreConfig(),
  ]);

  if (!order) notFound();

  return (
    <div className="max-w-3xl mx-auto">
      <PrintTriggerButton backHref="/admin/commandes" />

      <div className="bg-white border border-gray-300 rounded-xl p-8 print:border-0 print:p-0 space-y-6 text-gray-900">
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-black pb-5">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-[#b58b38]">
              FICHE ATELIER &amp; BON DE LIVRAISON
            </p>
            <h1 className="font-serif-title text-2xl font-bold mt-1">{config.brandName}</h1>
            <p className="text-xs text-gray-600 mt-0.5">
              {config.atelierCity} • {config.contactPhone} • {config.contactEmail}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-base font-bold">{order.reference}</p>
            <p className="text-xs text-gray-600">
              Date : {new Date(order.createdAt).toLocaleDateString("fr-FR")}
            </p>
            <p className="text-[11px] font-bold uppercase mt-1 px-2 py-0.5 border border-black inline-block rounded">
              {order.status}
            </p>
          </div>
        </div>

        {/* Client & Delivery Info */}
        <div className="grid grid-cols-2 gap-6 text-xs bg-[#faf8f5] print:bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Client destinataire
            </p>
            <p className="font-bold text-sm text-gray-900">{order.customerName}</p>
            <p className="mt-0.5">Tél. : {order.customerPhone}</p>
            {order.customerEmail && <p>E-mail : {order.customerEmail}</p>}
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Adresse de livraison
            </p>
            <p className="font-bold text-gray-900">{order.deliveryCity}</p>
            <p className="mt-0.5">{order.deliveryAddress}</p>
            {order.notes && <p className="mt-1 italic text-gray-600">Note : {order.notes}</p>}
          </div>
        </div>

        {/* Workshop Instructions Table */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
            Détail des pièces &amp; consignes de gravure atelier
          </h2>
          {order.items.map((item, idx) => (
            <div key={item.id} className="border border-gray-300 rounded-lg p-4 text-xs space-y-2">
              <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                <div>
                  <span className="font-bold text-sm">
                    #{idx + 1} — {item.quantity}x {item.productName}
                  </span>
                  <span className="ml-2 font-mono text-[11px] text-gray-500">
                    ({item.product.sku})
                  </span>
                </div>
                <span className="font-bold">
                  {formatXaf((item.unitPriceXaf + item.extraFeeXaf) * item.quantity)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                <div>
                  <span className="text-gray-500">Coloration :</span>{" "}
                  <strong>{item.metalColor || "Standard"}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Taille :</span>{" "}
                  <strong>{item.sizeSpec || "Standard"}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Matière :</span>{" "}
                  <strong>{item.materialChoice || "Origine"}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Symbole :</span>{" "}
                  <strong>{item.symbolChoice || "Aucun"}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500">Écrin :</span>{" "}
                  <strong>{item.boxOption || "Standard"}</strong>
                </div>
              </div>

              {item.engravingText && (
                <div className="mt-2 p-2.5 border border-black rounded bg-gray-50">
                  <span className="text-[10px] font-bold uppercase tracking-wider block text-gray-500">
                    Texte exact à graver ({item.engravingFont || "Classique"}) :
                  </span>
                  <span className="text-base font-serif-title font-bold">{item.engravingText}</span>
                </div>
              )}

              {item.customNotes && (
                <p className="text-xs italic text-gray-700">
                  Instructions client : {item.customNotes}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Totals & Cash on Delivery */}
        <div className="border-t-2 border-black pt-4 flex items-end justify-between gap-4">
          <div className="text-xs space-y-1">
            <p className="font-bold uppercase">Mode de règlement : PAIEMENT À LA LIVRAISON</p>
            <p className="text-gray-600">Vérification de la gravure et de l&apos;écrin avant remise.</p>
          </div>
          <div className="text-right text-xs space-y-1 min-w-[220px]">
            <div className="flex justify-between">
              <span className="text-gray-600">Sous-total :</span>
              <span>{formatXaf(order.subtotalXaf || order.totalXaf - order.deliveryFeeXaf)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Livraison :</span>
              <span>{order.deliveryFeeXaf === 0 ? "Offerte" : formatXaf(order.deliveryFeeXaf)}</span>
            </div>
            <div className="flex justify-between text-base font-bold pt-1 border-t border-gray-300">
              <span>À ENCAISSER :</span>
              <span>{formatXaf(order.totalXaf)}</span>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-6 text-xs text-gray-500">
          <div className="border-t border-gray-300 pt-2">Visa Contrôle Atelier</div>
          <div className="border-t border-gray-300 pt-2">Signature Client à réception</div>
        </div>
      </div>
    </div>
  );
}

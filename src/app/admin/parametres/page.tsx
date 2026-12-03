import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { SettingsFormClient } from "@/components/admin/SettingsFormClient";

export const dynamic = "force-dynamic";

export default async function AdminParametresPage() {
  const [session, settings, zones, team, auditLogs] = await Promise.all([
    getAdminSession(),
    prisma.storeSetting.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    }),
    prisma.deliveryZone.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.adminUser.findMany({
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          IDENTITÉ, FACTURATION PROFORMA, LIVRAISON &amp; JOURNAL RBAC
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Paramètres de la Maison
        </h1>
      </div>

      <SettingsFormClient
        currentUserId={session?.userId || ""}
        currentUserRole={session?.role || "STAFF"}
        initial={{
          brandName: settings.brandName,
          logoUrl: settings.logoUrl,
          whatsappNumber: settings.whatsappNumber,
          contactEmail: settings.contactEmail,
          contactPhone: settings.contactPhone,
          atelierCity: settings.atelierCity,
          deliveryNote: settings.deliveryNote,
          rccmNumber: settings.rccmNumber || "",
          niuNumber: settings.niuNumber || "",
          freeShippingThresholdXaf: settings.freeShippingThresholdXaf,
          defaultDeliveryFeeXaf: settings.defaultDeliveryFeeXaf,
          velvetBoxFeeXaf: settings.velvetBoxFeeXaf,
          giftBoxFeeXaf: settings.giftBoxFeeXaf,
          gscVerification: settings.gscVerification || "",
          gaMeasurementId: settings.gaMeasurementId || "",
          metaPixelId: settings.metaPixelId || "",
        }}
        zones={zones}
        team={team.map((m) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
        }))}
        auditLogs={auditLogs.map((log) => ({
          id: log.id,
          actorName: log.actorName,
          action: log.action,
          targetType: log.targetType,
          targetRef: log.targetRef,
          details: log.details,
          createdAt: log.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}

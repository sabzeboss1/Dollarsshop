import { prisma } from "./prisma";
import type { AdminSessionPayload } from "./auth";

export async function recordAuditLog(params: {
  session?: AdminSessionPayload | null;
  actorName?: string;
  action: string;
  targetType: string;
  targetRef?: string | null;
  details?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        adminUserId: params.session?.userId || null,
        actorName: params.session?.name || params.actorName || "Système",
        action: params.action,
        targetType: params.targetType,
        targetRef: params.targetRef || null,
        details: params.details || null,
      },
    });
  } catch (err) {
    console.error("[AUDIT-LOG-ERROR]", err);
  }
}

import type { UserRole } from "@prisma/client";
import { getAdminSession, type AdminSessionPayload } from "@/lib/auth";
import { ForbiddenError, UnauthorizedError } from "./errors";

export type AdminPermission =
  | "CATALOG_MANAGE"
  | "ORDERS_READ"
  | "ORDERS_MANAGE"
  | "LOGISTICS_MANAGE"
  | "PAYMENTS_VERIFY"
  | "ATELIER_MANAGE"
  | "B2B_MANAGE"
  | "REVIEWS_MANAGE"
  | "SMS_MANAGE"
  | "SETTINGS_MANAGE"
  | "TEAM_MANAGE";

const ROLE_PERMISSIONS: Record<UserRole, AdminPermission[]> = {
  ADMIN: [
    "CATALOG_MANAGE",
    "ORDERS_READ",
    "ORDERS_MANAGE",
    "LOGISTICS_MANAGE",
    "PAYMENTS_VERIFY",
    "ATELIER_MANAGE",
    "B2B_MANAGE",
    "REVIEWS_MANAGE",
    "SMS_MANAGE",
    "SETTINGS_MANAGE",
    "TEAM_MANAGE",
  ],
  STAFF: [
    "CATALOG_MANAGE",
    "ORDERS_READ",
    "ORDERS_MANAGE",
    "LOGISTICS_MANAGE",
    "PAYMENTS_VERIFY",
    "ATELIER_MANAGE",
    "B2B_MANAGE",
    "REVIEWS_MANAGE",
    "SMS_MANAGE",
  ],
  COMMERCIAL: [
    "ORDERS_READ",
    "ORDERS_MANAGE",
    "PAYMENTS_VERIFY",
    "B2B_MANAGE",
    "REVIEWS_MANAGE",
    "SMS_MANAGE",
  ],
  ATELIER: ["ORDERS_READ", "ATELIER_MANAGE", "SMS_MANAGE"],
  LOGISTIQUE: ["ORDERS_READ", "LOGISTICS_MANAGE", "SMS_MANAGE"],
};

export function hasPermission(role: UserRole, permission: AdminPermission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export async function requireAdminPermission(
  permission?: AdminPermission
): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new UnauthorizedError("Session expirée ou non authentifiée.");
  }
  if (permission && !hasPermission(session.role as UserRole, permission)) {
    throw new ForbiddenError("Action non autorisée pour votre rôle.");
  }
  return session;
}

import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/utils";

export interface QueueSmsInput {
  phone: string;
  body: string;
  category?: "SUIVI" | "PAIEMENT" | "STOCK" | "BON_A_GRAVER" | "AVIS";
  targetReference?: string;
}

export function normalizeSmsPhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "").trim();
}

/**
 * Enqueues an SMS in the database.
 * When smsProvider === "MANUAL" (default until a Cameroon/international SMS provider is configured),
 * messages stay in EN_ATTENTE in /admin/sms so staff can send them in 1 tap from their phone.
 * When an external SMS gateway env var is configured, this adapter can dispatch automatically.
 */
export async function queueSms(input: QueueSmsInput) {
  const cleanPhone = normalizeSmsPhone(input.phone);
  if (cleanPhone.length < 8) return null;

  const setting = await prisma.storeSetting
    .findUnique({ where: { id: "default" }, select: { smsProvider: true } })
    .catch(() => null);

  const provider = setting?.smsProvider || "MANUAL";

  return prisma.smsMessage.create({
    data: {
      phone: cleanPhone,
      body: input.body.trim(),
      category: input.category || "SUIVI",
      targetReference: input.targetReference || null,
      status: "EN_ATTENTE",
      provider,
    },
  });
}

export async function queueOrderStatusSms(params: {
  phone: string;
  customerName: string;
  reference: string;
  status: string;
  estimatedRange?: string | null;
}) {
  const baseUrl = getSiteUrl();
  const trackUrl = `${baseUrl}/suivi?ref=${encodeURIComponent(params.reference)}`;

  let body = "";
  switch (params.status) {
    case "NOUVEAU":
      body = `Dollars Bijoux : Bonjour ${params.customerName}, votre commande ${params.reference} est enregistrée${
        params.estimatedRange ? ` (livraison estimée ${params.estimatedRange})` : ""
      }. Suivi : ${trackUrl}`;
      break;
    case "CONFIRME":
      body = `Dollars Bijoux : Votre commande ${params.reference} est confirmée par l'atelier. Suivi : ${trackUrl}`;
      break;
    case "EN_PREPARATION":
      body = `Dollars Bijoux : Votre création ${params.reference} est en cours de préparation / gravure en atelier. Suivi : ${trackUrl}`;
      break;
    case "EN_LIVRAISON":
      body = `Dollars Bijoux : Votre commande ${params.reference} est en cours de livraison ! Notre livreur vous contactera sous peu. Suivi : ${trackUrl}`;
      break;
    case "LIVRE":
      body = `Dollars Bijoux : Merci ${params.customerName} ! Votre commande ${params.reference} est livrée. Donnez votre avis en 2 clics : ${trackUrl}`;
      break;
    default:
      return null;
  }

  return queueSms({
    phone: params.phone,
    body,
    category: params.status === "LIVRE" ? "AVIS" : "SUIVI",
    targetReference: params.reference,
  });
}

export async function triggerRestockAlertsForProduct(productId: string) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, name: true, slug: true, stockQty: true },
  });
  if (!product || product.stockQty <= 0) return 0;

  const alerts = await prisma.stockAlert.findMany({
    where: { productId, notifiedAt: null },
  });
  if (alerts.length === 0) return 0;

  const baseUrl = getSiteUrl();
  const productUrl = `${baseUrl}/bijoux/${product.slug}`;
  const now = new Date();

  for (const alert of alerts) {
    await queueSms({
      phone: alert.phone,
      category: "STOCK",
      targetReference: product.slug,
      body: `Dollars Bijoux : Bonne nouvelle ! « ${product.name} »${
        alert.variant ? ` (${alert.variant})` : ""
      } est de nouveau disponible en stock. Commandez ici : ${productUrl}`,
    });
  }

  await prisma.stockAlert.updateMany({
    where: { id: { in: alerts.map((a) => a.id) } },
    data: { notifiedAt: now },
  });

  return alerts.length;
}

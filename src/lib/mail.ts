import { formatXaf, getSiteUrl } from "./utils";

interface SendMailArgs {
  to: string | string[];
  subject: string;
  html: string;
}

/**
 * Sends transactional notifications via Resend REST API when RESEND_API_KEY is configured.
 * Gracefully logs a structured preview in development without failing orders if no API key is set.
 */
export async function sendTransactionalEmail({ to, subject, html }: SendMailArgs): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || "Dollars Bijoux <no-reply@dollarsbijoux.com>";

  if (!apiKey) {
    console.info(`[MAIL-DRYRUN] To: ${Array.isArray(to) ? to.join(", ") : to} | Subject: ${subject}`);
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error("[MAIL-ERROR]", res.status, body);
    }
  } catch (err) {
    console.error("[MAIL-NETWORK-ERROR]", err);
  }
}

export async function notifyNewOrder(params: {
  adminEmail: string;
  reference: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  deliveryCity: string;
  deliveryAddress: string;
  totalXaf: number;
  itemsSummary: string[];
}) {
  const trackUrl = `${getSiteUrl()}/suivi?ref=${encodeURIComponent(params.reference)}`;

  await sendTransactionalEmail({
    to: params.adminEmail,
    subject: `[Nouvelle Commande ${params.reference}] ${params.customerName} — ${formatXaf(params.totalXaf)}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;color:#111;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:10px;">
        <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#b58b38;font-weight:700;margin:0 0 8px;">DOLLARS BIJOUX • NOUVELLE COMMANDE B2C</p>
        <h2 style="margin:0 0 12px;font-family:Georgia,serif;">Commande ${params.reference}</h2>
        <p style="font-size:14px;margin:0 0 6px;"><strong>Client :</strong> ${params.customerName} (${params.customerPhone})</p>
        <p style="font-size:14px;margin:0 0 6px;"><strong>Livraison :</strong> ${params.deliveryCity} — ${params.deliveryAddress}</p>
        <p style="font-size:14px;margin:0 0 16px;"><strong>Total à encaisser à la livraison :</strong> <span style="color:#b58b38;font-weight:700;">${formatXaf(params.totalXaf)}</span></p>
        <ul style="font-size:13px;padding-left:18px;margin:0 0 16px;">
          ${params.itemsSummary.map((line) => `<li style="margin-bottom:4px;">${line}</li>`).join("")}
        </ul>
        <a href="${getSiteUrl()}/admin/commandes" style="display:inline-block;background:#000;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;">Ouvrir dans l'administration</a>
      </div>
    `,
  });

  if (params.customerEmail) {
    await sendTransactionalEmail({
      to: params.customerEmail,
      subject: `Confirmation de votre commande ${params.reference} — Dollars Bijoux`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;color:#111;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:10px;">
          <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#b58b38;font-weight:700;margin:0 0 8px;">DOLLARS BIJOUX — DB INDUSTRIE</p>
          <h2 style="margin:0 0 12px;font-family:Georgia,serif;">Merci ${params.customerName}</h2>
          <p style="font-size:14px;line-height:1.6;">Votre commande <strong>${params.reference}</strong> est bien enregistrée en <strong>paiement à la livraison</strong> (${formatXaf(params.totalXaf)}).</p>
          <p style="font-size:14px;line-height:1.6;">Vous pouvez suivre l'avancement de votre préparation et de votre livraison à tout moment :</p>
          <a href="${trackUrl}" style="display:inline-block;background:#000;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;margin-top:8px;">Suivre ma commande</a>
        </div>
      `,
    });
  }
}

export async function notifyNewQuote(params: {
  adminEmail: string;
  reference: string;
  requestType: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  corporateCategory: string;
  estimatedQty: number;
}) {
  const trackUrl = `${getSiteUrl()}/suivi?ref=${encodeURIComponent(params.reference)}`;

  await sendTransactionalEmail({
    to: params.adminEmail,
    subject: `[Corporate ${params.reference}] ${params.companyName} — ${params.requestType}`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;color:#111;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:10px;">
        <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#b58b38;font-weight:700;margin:0 0 8px;">DB INDUSTRIE • NOUVEAU DOSSIER CORPORATE</p>
        <h2 style="margin:0 0 12px;font-family:Georgia,serif;">Dossier ${params.reference}</h2>
        <p style="font-size:14px;margin:0 0 6px;"><strong>Organisation :</strong> ${params.companyName} (${params.contactName})</p>
        <p style="font-size:14px;margin:0 0 6px;"><strong>Contact :</strong> ${params.phone} • ${params.email}</p>
        <p style="font-size:14px;margin:0 0 16px;"><strong>Besoin :</strong> ${params.requestType} — ${params.corporateCategory} (${params.estimatedQty} pcs)</p>
        <a href="${getSiteUrl()}/admin/devis" style="display:inline-block;background:#000;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;">Traiter dans le back-office</a>
      </div>
    `,
  });

  await sendTransactionalEmail({
    to: params.email,
    subject: `Votre dossier Corporate ${params.reference} — DB Industrie`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;color:#111;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:10px;">
        <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#b58b38;font-weight:700;margin:0 0 8px;">DB INDUSTRIE • ESPACE CORPORATE</p>
        <h2 style="margin:0 0 12px;font-family:Georgia,serif;">Dossier ${params.reference} bien reçu</h2>
        <p style="font-size:14px;line-height:1.6;">Bonjour ${params.contactName}, notre équipe corporate a bien enregistré votre demande pour <strong>${params.companyName}</strong> (${params.corporateCategory}, ${params.estimatedQty} pièces) et vous recontacte sous 24h ouvrées.</p>
        <a href="${trackUrl}" style="display:inline-block;background:#000;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;margin-top:8px;">Suivre mon dossier</a>
      </div>
    `,
  });
}

export async function notifyNewProfessionOrder(params: {
  adminEmail: string;
  reference: string;
  mode: string;
  professionName: string;
  productName: string;
  quantity: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  emblemChoice: string;
  engravingSummary: string;
}) {
  const trackUrl = `${getSiteUrl()}/suivi?ref=${encodeURIComponent(params.reference)}`;

  await sendTransactionalEmail({
    to: params.adminEmail,
    subject: `[Corps de Métier ${params.reference}] ${params.professionName} — ${params.customerName} (${params.quantity} pcs)`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;color:#111;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:10px;">
        <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#b58b38;font-weight:700;margin:0 0 8px;">DOLLARS BIJOUX • DOSSIER CORPS DE MÉTIER</p>
        <h2 style="margin:0 0 12px;font-family:Georgia,serif;">Dossier ${params.reference} (${params.mode})</h2>
        <p style="font-size:14px;margin:0 0 6px;"><strong>Corporation :</strong> ${params.professionName}</p>
        <p style="font-size:14px;margin:0 0 6px;"><strong>Pièce :</strong> ${params.quantity}x ${params.productName}</p>
        <p style="font-size:14px;margin:0 0 6px;"><strong>Emblème &amp; Gravure :</strong> ${params.emblemChoice} — ${params.engravingSummary}</p>
        <p style="font-size:14px;margin:0 0 16px;"><strong>Client :</strong> ${params.customerName} (${params.customerPhone})</p>
        <a href="${getSiteUrl()}/admin/dossiers-metiers" style="display:inline-block;background:#000;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;">Ouvrir le dossier atelier</a>
      </div>
    `,
  });

  if (params.customerEmail) {
    await sendTransactionalEmail({
      to: params.customerEmail,
      subject: `Votre dossier sur mesure ${params.reference} — Dollars Bijoux`,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;color:#111;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:10px;">
          <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#b58b38;font-weight:700;margin:0 0 8px;">DISTINCTIONS &amp; CORPS DE MÉTIER</p>
          <h2 style="margin:0 0 12px;font-family:Georgia,serif;">Dossier ${params.reference} enregistré</h2>
          <p style="font-size:14px;line-height:1.6;">Bonjour ${params.customerName}, notre atelier prépare votre <strong>Bon à Graver</strong> pour <strong>${params.quantity}x ${params.productName}</strong> (${params.professionName}).</p>
          <a href="${trackUrl}" style="display:inline-block;background:#000;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;margin-top:8px;">Suivre mon dossier sur mesure</a>
        </div>
      `,
    });
  }
}

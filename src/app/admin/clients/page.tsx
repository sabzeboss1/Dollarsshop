import { Phone, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatXaf } from "@/lib/utils";

export const dynamic = "force-dynamic";

function normalizePhoneKey(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  return digits.slice(-9) || phone.trim();
}

export default async function AdminClientsPage() {
  const [orders, profOrders, quotes] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.professionOrder.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.quoteRequest.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  interface ClientRecord {
    key: string;
    name: string;
    phone: string;
    email: string | null;
    city: string;
    b2cCount: number;
    metierCount: number;
    corporateCount: number;
    totalRevenueXaf: number;
    knownSpecs: Set<string>;
    lastActivity: Date;
  }

  const map = new Map<string, ClientRecord>();

  const ensureClient = (
    phone: string,
    name: string,
    email: string | null,
    city: string,
    date: Date
  ) => {
    const key = normalizePhoneKey(phone);
    let rec = map.get(key);
    if (!rec) {
      rec = {
        key,
        name,
        phone,
        email,
        city,
        b2cCount: 0,
        metierCount: 0,
        corporateCount: 0,
        totalRevenueXaf: 0,
        knownSpecs: new Set<string>(),
        lastActivity: date,
      };
      map.set(key, rec);
    } else if (date > rec.lastActivity) {
      rec.lastActivity = date;
    }
    if (!rec.email && email) rec.email = email;
    return rec;
  };

  for (const o of orders) {
    const rec = ensureClient(
      o.customerPhone,
      o.customerName,
      o.customerEmail,
      o.deliveryCity,
      o.createdAt
    );
    rec.b2cCount += 1;
    if (o.status !== "ANNULE" && o.status !== "RETOURNE") {
      rec.totalRevenueXaf += o.totalXaf;
    }
    for (const it of o.items) {
      if (it.sizeSpec) rec.knownSpecs.add(it.sizeSpec);
      if (it.engravingText) rec.knownSpecs.add(`« ${it.engravingText} »`);
    }
  }

  for (const m of profOrders) {
    const rec = ensureClient(
      m.customerPhone,
      m.customerName,
      m.customerEmail,
      m.deliveryCity,
      m.createdAt
    );
    rec.metierCount += 1;
    if (m.status !== "ANNULE") {
      rec.totalRevenueXaf += m.agreedTotalXaf || m.basePriceXaf * m.quantity;
    }
    rec.knownSpecs.add(m.professionName);
    if (m.sizeSpec) rec.knownSpecs.add(m.sizeSpec);
  }

  for (const q of quotes) {
    const rec = ensureClient(
      q.phone,
      `${q.contactName} (${q.companyName})`,
      q.email,
      q.deliveryCity || "Corporate",
      q.createdAt
    );
    rec.corporateCount += 1;
    if (q.status === "VALIDE") {
      rec.totalRevenueXaf += q.quotedTotalXaf;
    }
    rec.knownSpecs.add(q.companyName);
  }

  const clients = Array.from(map.values()).sort(
    (a, b) => b.totalRevenueXaf - a.totalRevenueXaf || b.lastActivity.getTime() - a.lastActivity.getTime()
  );

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
            CRM UNIFIÉ • B2C, MÉTIERS &amp; CORPORATE
          </p>
          <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
            Fichier Clients ({clients.length})
          </h1>
          <p className="text-xs text-gray-600 mt-1">
            Consolidation automatique par numéro de téléphone : historique d&apos;achats, tailles
            connues, gravures et relance WhatsApp en 1 clic.
          </p>
        </div>
      </div>

      {clients.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-12 text-center text-xs text-gray-500">
          <Users className="w-6 h-6 text-gray-400 mx-auto mb-2" />
          Aucun client enregistré pour le moment.
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-200 bg-[#faf8f5] text-[10px] uppercase tracking-wider text-gray-500">
                <th className="py-3.5 px-4">Client &amp; Ville</th>
                <th className="py-3.5 px-4">Dossiers</th>
                <th className="py-3.5 px-4">Tailles / Gravures / Infos</th>
                <th className="py-3.5 px-4">Valeur cumulée</th>
                <th className="py-3.5 px-4 text-right">Contact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {clients.map((c) => {
                const cleanWa = c.phone.replace(/[^\d]/g, "");
                return (
                  <tr key={c.key} className="hover:bg-[#faf8f5]/60">
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-gray-900">{c.name}</p>
                      <p className="text-[11px] text-gray-500">
                        {c.phone} • {c.city}
                        {c.email ? ` • ${c.email}` : ""}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        {c.b2cCount > 0 && (
                          <span className="bg-gray-100 px-2 py-0.5 rounded font-medium">
                            {c.b2cCount} B2C
                          </span>
                        )}
                        {c.metierCount > 0 && (
                          <span className="bg-[#fcf6e8] border border-[#e8d6ad] text-[#9b7424] px-2 py-0.5 rounded font-medium">
                            {c.metierCount} Métier
                          </span>
                        )}
                        {c.corporateCount > 0 && (
                          <span className="bg-[#141414] text-[#d7aa52] px-2 py-0.5 rounded font-medium">
                            {c.corporateCount} Corporate
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {Array.from(c.knownSpecs)
                          .slice(0, 4)
                          .map((sp) => (
                            <span
                              key={sp}
                              className="text-[10px] bg-gray-50 border border-gray-200 px-2 py-0.5 rounded text-gray-700"
                            >
                              {sp}
                            </span>
                          ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#b58b38] whitespace-nowrap">
                      {formatXaf(c.totalRevenueXaf)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {cleanWa.length >= 8 && (
                        <a
                          href={`https://wa.me/${cleanWa}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 border border-gray-300 hover:border-black px-3 py-1.5 rounded-lg font-medium text-gray-800 hover:text-black transition"
                        >
                          <Phone className="w-3 h-3 text-emerald-700" />
                          <span>Relancer</span>
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

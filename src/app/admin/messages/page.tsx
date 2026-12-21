import { prisma } from "@/lib/prisma";
import { ContactMessagesClient } from "@/components/admin/ContactMessagesClient";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const newCount = messages.filter((m) => m.status === "NOUVEAU").length;

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
          CONTACT &amp; PROPOSITIONS DE MÉTIERS
        </p>
        <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
          Messages Contact ({newCount} nouveau{newCount > 1 ? "x" : ""})
        </h1>
        <p className="text-xs text-gray-600 mt-1">
          Retrouvez ici tous les messages envoyés depuis la page Contact ainsi que les propositions
          de nouveaux corps de métier (avec les photos jointes).
        </p>
      </div>

      <ContactMessagesClient
        messages={messages.map((m) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}

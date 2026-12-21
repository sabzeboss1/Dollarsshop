import { prisma } from "@/lib/prisma";
import { CorporateManagerClient } from "@/components/admin/CorporateManagerClient";
import { CorporateSamplesManagerClient } from "@/components/admin/CorporateSamplesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCorporatePage() {
  const [items, samples] = await Promise.all([
    prisma.corporateCategory.findMany({
      orderBy: { sortOrder: "asc" },
    }),
    prisma.corporateSample.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <div className="space-y-10">
      <section className="space-y-5">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
            DB INDUSTRY • OFFRE ENTREPRISES
          </p>
          <h1 className="font-serif-title text-2xl sm:text-3xl font-bold text-gray-900">
            Gammes Entreprises ({items.length})
          </h1>
        </div>

        <CorporateManagerClient items={items} />
      </section>

      <section className="space-y-5 pt-8 border-t border-gray-200">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#b58b38]">
            PORTFOLIO &amp; ÉCHANTILLONS PAYANTS
          </p>
          <h2 className="font-serif-title text-xl sm:text-2xl font-bold text-gray-900">
            Réalisations déjà faites &amp; Échantillons payants ({samples.length})
          </h2>
          <p className="text-xs text-gray-600 mt-1">
            Ajoutez ici les exemples déjà fabriqués par gamme (ex. Pin&rsquo;s &amp; insignes,
            Boutons de manchette…). Les entreprises peuvent les consulter, commander et payer un
            échantillon par Mobile Money ou demander un devis.
          </p>
        </div>

        <CorporateSamplesManagerClient
          samples={samples}
          categoryNames={items.map((i) => i.name)}
        />
      </section>
    </div>
  );
}

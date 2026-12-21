import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getStoreConfig } from "@/lib/settings";

export default async function NotFound() {
  const config = await getStoreConfig();

  return (
    <>
      <Header logoUrl={config.logoUrl} />
      <main className="flex-grow flex items-center justify-center px-4 py-20 bg-[#faf8f5]">
        <div className="max-w-lg w-full bg-white border border-gray-200 rounded-xl p-8 sm:p-10 text-center shadow-sm">
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#b58b38]">
            ERREUR 404 • PAGE INTROUVABLE
          </p>
          <h1 className="font-serif-title text-3xl sm:text-4xl font-bold text-gray-900 mt-2">
            Page introuvable
          </h1>
          <p className="text-sm text-gray-600 mt-3 leading-relaxed">
            Cette page n&rsquo;existe plus, mais nos bijoux sont toujours là.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/catalogue"
              className="bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-6 py-3 rounded-lg transition"
            >
              Retour au catalogue
            </Link>
          </div>
        </div>
      </main>
      <Footer logoUrl={config.logoUrl} />
    </>
  );
}

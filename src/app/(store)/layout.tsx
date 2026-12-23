import Link from "next/link";
import { Wrench, MessageCircle, MapPin, Clock } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { HelpDrawer } from "@/components/layout/HelpDrawer";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  let logoUrl = "/images/logo.png";
  let whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "237694577671";
  let maintenanceMode = false;
  let maintenanceTitle = "Notre boutique fait peau neuve";
  let maintenanceMessage =
    "Nous préparons de nouvelles créations en atelier. Nous revenons très vite ! Vous pouvez toujours nous écrire sur WhatsApp.";

  try {
    const setting = await prisma.storeSetting.findUnique({
      where: { id: "default" },
      select: {
        logoUrl: true,
        whatsappNumber: true,
        maintenanceMode: true,
        maintenanceTitle: true,
        maintenanceMessage: true,
      },
    });
    if (setting?.logoUrl) logoUrl = setting.logoUrl;
    if (setting?.whatsappNumber) whatsappNumber = setting.whatsappNumber;
    if (setting?.maintenanceMode) maintenanceMode = true;
    if (setting?.maintenanceTitle) maintenanceTitle = setting.maintenanceTitle;
    if (setting?.maintenanceMessage) maintenanceMessage = setting.maintenanceMessage;
  } catch {
    // fallback to default settings
  }

  if (maintenanceMode) {
    return (
      <main className="min-h-screen bg-[#141414] text-white flex flex-col items-center justify-center px-4 py-12">
        <div className="max-w-xl w-full bg-[#1d1d1f] border border-neutral-800 rounded-2xl p-7 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="flex justify-center">
            <div className="bg-white rounded-xl px-4 py-2.5 inline-flex items-center justify-center">
              <BrandLogo src={logoUrl} height={42} />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#d7aa52]/15 border border-[#d7aa52]/40 text-[#d7aa52] text-[11px] font-bold uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full">
            <Wrench className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Maintenance en cours</span>
          </div>

          <div className="space-y-2.5">
            <h1 className="font-serif-title text-2xl sm:text-4xl font-bold text-white leading-tight">
              {maintenanceTitle}
            </h1>
            <p className="text-sm text-neutral-300 leading-relaxed">{maintenanceMessage}</p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={buildWhatsAppLink(
                "Bonjour Dollars Bijoux, je vous écris pendant la maintenance du site.",
                whatsappNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#d7aa52] hover:bg-[#c59a3f] text-black text-sm font-semibold px-6 py-3 rounded-lg transition"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={2} />
              <span>Écrire sur WhatsApp</span>
            </a>
          </div>

          <div className="pt-5 border-t border-neutral-800 space-y-2 text-xs text-neutral-400">
            <p className="inline-flex items-center justify-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#c59a3f] shrink-0" />
              <span>
                Boutique Yaoundé : Carrefour Intendance, avenue Kennedy · Douala : Logpom (sur RDV)
              </span>
            </p>
            <p className="inline-flex items-center justify-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#c59a3f] shrink-0" />
              <span>Lundi à vendredi : 9h à 17h · Samedi : 9h à 16h</span>
            </p>
          </div>
        </div>

        <Link
          href="/admin"
          className="mt-6 text-[11px] text-neutral-500 hover:text-neutral-300 transition underline"
        >
          Accès administration
        </Link>
      </main>
    );
  }

  return (
    <>
      <Header logoUrl={logoUrl} />
      <CartDrawer />
      <main className="flex-grow">{children}</main>
      <Footer logoUrl={logoUrl} />
      <HelpDrawer whatsappNumber={whatsappNumber} />
      <CookieBanner />
    </>
  );
}

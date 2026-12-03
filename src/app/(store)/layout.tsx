import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { prisma } from "@/lib/prisma";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  let logoUrl = "/images/logo.png";
  let whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "237600000000";

  try {
    const setting = await prisma.storeSetting.findUnique({
      where: { id: "default" },
      select: { logoUrl: true, whatsappNumber: true },
    });
    if (setting?.logoUrl) logoUrl = setting.logoUrl;
    if (setting?.whatsappNumber) whatsappNumber = setting.whatsappNumber;
  } catch {
    // fallback to default settings
  }

  return (
    <>
      <Header logoUrl={logoUrl} />
      <CartDrawer />
      <main className="flex-grow">{children}</main>
      <Footer logoUrl={logoUrl} />
      <FloatingWhatsApp whatsappNumber={whatsappNumber} />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Globe } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const metadata: Metadata = {
  title: "Administration | Dollars Bijoux - DB Industrie",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  if (!session) {
    return <div className="min-h-screen bg-[#f5f4f1]">{children}</div>;
  }

  const [
    pendingOrders,
    pendingPayments,
    pendingSms,
    pendingProfessionOrders,
    pendingQuotes,
    pendingReviews,
    pendingMessages,
    publishedProducts,
  ] = await Promise.all([
    prisma.order.count({ where: { status: "NOUVEAU" } }),
    prisma.payment.count({ where: { status: "EN_VERIFICATION" } }),
    prisma.smsMessage.count({ where: { status: "EN_ATTENTE" } }),
    prisma.professionOrder.count({ where: { status: "NOUVEAU" } }),
    prisma.quoteRequest.count({ where: { status: "NOUVEAU" } }),
    prisma.review.count({ where: { isApproved: false } }),
    prisma.contactMessage.count({ where: { status: "NOUVEAU" } }),
    prisma.product.count({ where: { isPublished: true } }),
  ]);

  return (
    <div className="min-h-screen bg-[#f5f4f1] print:bg-white flex flex-col lg:flex-row">
      <AdminSidebar
        userName={session.name}
        userEmail={session.email}
        userRole={session.role}
        pendingOrders={pendingOrders}
        pendingPayments={pendingPayments}
        pendingSms={pendingSms}
        pendingProfessionOrders={pendingProfessionOrders}
        pendingQuotes={pendingQuotes}
        pendingReviews={pendingReviews}
        pendingMessages={pendingMessages}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Executive Topbar */}
        <header className="print:hidden sticky top-0 z-30 h-16 bg-white border-b border-gray-200 px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              {publishedProducts} bijoux indexés Google
            </span>
            <Link
              href="/sitemap.xml"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-black transition"
            >
              <Globe className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>sitemap.xml</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/admin/commandes/nouvelle"
              className="hidden md:inline-flex items-center gap-1.5 border border-gray-200 hover:border-black bg-[#faf8f5] text-gray-900 text-xs font-semibold px-3.5 py-2 rounded-lg transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#b58b38]" strokeWidth={2} />
              <span>Saisie commande</span>
            </Link>
            <Link
              href="/admin/seo"
              className="hidden sm:inline-flex items-center border border-gray-200 hover:border-black bg-white text-gray-800 text-xs font-medium px-3.5 py-2 rounded-lg transition"
            >
              Audit SEO
            </Link>
            <Link
              href="/admin/bijoux/nouveau"
              className="inline-flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Nouveau bijou</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

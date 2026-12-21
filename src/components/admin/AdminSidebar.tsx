"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  Gem,
  FolderTree,
  Award,
  Building2,
  Globe,
  ShoppingBag,
  FileSpreadsheet,
  MessageSquareText,
  Smartphone,
  MessageSquare,
  Users,
  Settings,
  ExternalLink,
  LogOut,
  Mail,
} from "lucide-react";

interface AdminSidebarProps {
  userName: string;
  userEmail: string;
  userRole?: string;
  pendingOrders: number;
  pendingPayments?: number;
  pendingSms?: number;
  pendingProfessionOrders: number;
  pendingQuotes: number;
  pendingReviews: number;
  pendingMessages?: number;
}

export function AdminSidebar({
  userName,
  userEmail,
  userRole = "ADMIN",
  pendingOrders,
  pendingPayments = 0,
  pendingSms = 0,
  pendingProfessionOrders,
  pendingQuotes,
  pendingReviews,
  pendingMessages = 0,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const sections = [
    {
      title: "Pilotage",
      items: [
        { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true, badge: 0 },
        { href: "/admin/rapports", label: "Rapports & Graphes", icon: BarChart3, exact: false, badge: 0 },
      ],
    },
    {
      title: "Catalogue & SEO",
      items: [
        { href: "/admin/bijoux", label: "Bijoux & Produits", icon: Gem, exact: false, badge: 0 },
        { href: "/admin/categories", label: "Catégories", icon: FolderTree, exact: false, badge: 0 },
        { href: "/admin/metiers", label: "Corps de métier", icon: Award, exact: false, badge: 0 },
        { href: "/admin/corporate", label: "Gammes Corporate", icon: Building2, exact: false, badge: 0 },
        { href: "/admin/seo", label: "Indexation Google", icon: Globe, exact: false, badge: 0 },
      ],
    },
    {
      title: "Opérations",
      items: [
        {
          href: "/admin/commandes",
          label: "Commandes B2C",
          icon: ShoppingBag,
          exact: false,
          badge: pendingOrders,
        },
        {
          href: "/admin/paiements",
          label: "Paiements MoMo / OM",
          icon: Smartphone,
          exact: false,
          badge: pendingPayments,
        },
        {
          href: "/admin/sms",
          label: "File SMS & Réassort",
          icon: MessageSquare,
          exact: false,
          badge: pendingSms,
        },
        {
          href: "/admin/dossiers-metiers",
          label: "Dossiers Métiers",
          icon: Award,
          exact: false,
          badge: pendingProfessionOrders,
        },
        {
          href: "/admin/devis",
          label: "Corporate & Échantillons",
          icon: FileSpreadsheet,
          exact: false,
          badge: pendingQuotes,
        },
        {
          href: "/admin/clients",
          label: "Fichier Clients CRM",
          icon: Users,
          exact: false,
          badge: 0,
        },
        {
          href: "/admin/avis",
          label: "Avis clients",
          icon: MessageSquareText,
          exact: false,
          badge: pendingReviews,
        },
        {
          href: "/admin/messages",
          label: "Messages Contact",
          icon: Mail,
          exact: false,
          badge: pendingMessages,
        },
      ],
    },
    {
      title: "Maison",
      items: [
        { href: "/admin/parametres", label: "Paramètres & Logo", icon: Settings, exact: false, badge: 0 },
      ],
    },
  ];

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <aside className="print:hidden w-full lg:w-[260px] bg-[#141414] text-white lg:min-h-screen flex flex-col shrink-0 border-b lg:border-b-0 lg:border-r border-neutral-800">
      {/* Brand header */}
      <div className="px-5 py-5 border-b border-neutral-800/90 flex items-center justify-between lg:block">
        <Link href="/admin" className="block">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded bg-[#c59a3f] text-black font-serif-title font-bold text-sm flex items-center justify-center shrink-0">
              DB
            </span>
            <div>
              <p className="font-serif-title text-base font-bold text-white leading-tight">
                Dollars Bijoux
              </p>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#c59a3f] font-semibold">
                DB Industrie Admin
              </p>
            </div>
          </div>
        </Link>
      </div>

      {/* Grouped Navigation */}
      <nav className="p-3.5 flex-1 overflow-y-auto space-y-5">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
              {section.title}
            </p>
            <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                      active
                        ? "bg-white text-black font-semibold shadow-sm"
                        : "text-neutral-300 hover:bg-neutral-800/80 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${active ? "text-[#b58b38]" : "text-neutral-400"}`}
                        strokeWidth={1.75}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center ${
                          active ? "bg-black text-white" : "bg-[#c59a3f] text-black"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer / Profile */}
      <div className="p-3.5 border-t border-neutral-800/90 space-y-2">
        <div className="px-3 py-2 rounded-lg bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-white truncate">{userName}</p>
            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-neutral-800 text-[#d7aa52] shrink-0">
              {userRole}
            </span>
          </div>
          <p className="text-[11px] text-neutral-400 truncate mt-0.5">{userEmail}</p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-medium text-neutral-300 bg-neutral-900 hover:bg-neutral-800 hover:text-white border border-neutral-800 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Boutique</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-[11px] font-medium text-neutral-400 bg-neutral-900 hover:bg-neutral-800 hover:text-red-400 border border-neutral-800 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Quitter</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

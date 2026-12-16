"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  Bell,
  Briefcase,
  Building2,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  FolderKanban,
  Handshake,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Navigation,
  Package,
  Palette,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { FieldGearLogo } from "@/components/BrandMark";
import { useAdminSession } from "@/hooks/useAdminSession";
import { adminFetch } from "@/services/api";

const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Categories", href: "/categories", icon: FolderKanban },
  { label: "Sports", href: "/sports", icon: Trophy },
  { label: "Product Variants", href: "/variants", icon: Layers },
  { label: "Design Templates", href: "/templates", icon: Palette },
  { label: "Kit Designer Assets", href: "/design-elements", icon: Sparkles },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Teams", href: "/teams", icon: UsersRound },
  { label: "Enquiries", href: "/enquiries", icon: ClipboardList },
  { label: "Quotations", href: "/quotations", icon: FileSpreadsheet },
  { label: "Partners", href: "/partners", icon: Handshake },
  { label: "Technical Partners", href: "/technical-partners", icon: Building2 },
  { label: "Testimonials", href: "/testimonials", icon: Award },
  { label: "Gallery", href: "/gallery", icon: ImageIcon },
  { label: "Homepage Management", href: "/homepage", icon: Home },
  { label: "Navigation Management", href: "/navigation", icon: Navigation },
  { label: "Contact Enquiries", href: "/contact-enquiries", icon: MessageSquare },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface NotificationPayload {
  unreadCount: number;
  newEnquiries: { _id: string; reference: string; companyOrTeamName: string; sport: string }[];
  newContacts: { _id: string; reference: string; fullName: string; subject: string }[];
  draftQuotationsCount: number;
}

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const admin = useAdminSession(pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notif, setNotif] = useState<NotificationPayload | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");

  const storefrontUrl =
    process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000";

  useEffect(() => {
    adminFetch("/api/admin/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setNotif(d);
      })
      .catch(() => null);
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST", credentials: "include" });
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("fg_admin_token");
    }
    router.push("/login");
    router.refresh();
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    if (q.toUpperCase().startsWith("FG-")) {
      router.push(`/enquiries?q=${encodeURIComponent(q)}`);
    } else {
      router.push(`/products?q=${encodeURIComponent(q)}`);
    }
  }

  return (
    <div className="min-h-screen bg-fg-grey flex">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-fg-black text-white flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <Link href="/" className="flex items-center gap-2">
            <FieldGearLogo variant="light" />
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 text-white/70 hover:text-white" aria-label="Close sidebar">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-[11px] uppercase tracking-wider text-white/60">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-fg-orange" />
            Admin Control
          </span>
          <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white">
            {admin?.role || "staff"}
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  active ? "bg-fg-orange text-white font-semibold" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 shrink-0">
          <a
            href={storefrontUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-3 py-2 rounded-md bg-white/5 hover:bg-white/10 text-xs font-semibold uppercase tracking-wider text-white/90"
          >
            <span>View Storefront</span>
            <ExternalLink className="w-3.5 h-3.5 text-fg-orange" />
          </a>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-fg-border px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-md border border-fg-border text-fg-black hover:bg-fg-grey" aria-label="Open menu">
              <Menu className="w-5 h-5" />
            </button>
            <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center bg-fg-grey rounded-md px-3 py-1.5 w-64 md:w-80 border border-transparent focus-within:border-fg-black">
              <Search className="w-4 h-4 text-fg-slate shrink-0" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Search FG-2026-... or product..."
                className="bg-transparent text-sm px-2.5 w-full focus:outline-none text-fg-black"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative">
              <button
                onClick={() => { setNotifOpen(!notifOpen); setAccountOpen(false); }}
                className="relative p-2 rounded-md border border-fg-border hover:bg-fg-grey text-fg-black"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {notif && notif.unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-fg-orange text-white text-[10px] font-bold flex items-center justify-center">
                    {notif.unreadCount > 9 ? "9+" : notif.unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-fg-border rounded-lg shadow-xl p-3 z-40">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-fg-border">
                    <span className="text-xs font-bold uppercase tracking-wider">Live Notifications</span>
                    <span className="text-xs text-fg-slate">{notif?.draftQuotationsCount || 0} draft quotes</span>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notif?.newEnquiries?.map((e) => (
                      <Link key={e._id} href={`/enquiries?q=${encodeURIComponent(e.reference)}`} onClick={() => setNotifOpen(false)} className="block p-2 rounded bg-fg-grey hover:bg-fg-orange/10 text-xs">
                        <div className="font-bold text-fg-black">{e.reference} — {e.companyOrTeamName}</div>
                        <div className="text-fg-slate">New {e.sport} kit enquiry</div>
                      </Link>
                    ))}
                    {notif?.newContacts?.map((c) => (
                      <Link key={c._id} href="/contact-enquiries" onClick={() => setNotifOpen(false)} className="block p-2 rounded bg-fg-grey hover:bg-fg-orange/10 text-xs">
                        <div className="font-bold text-fg-black">{c.reference} — {c.fullName}</div>
                        <div className="text-fg-slate truncate">{c.subject}</div>
                      </Link>
                    ))}
                    {(!notif || notif.unreadCount === 0) && (
                      <p className="text-xs text-fg-slate py-4 text-center">No pending new enquiries.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => { setAccountOpen(!accountOpen); setNotifOpen(false); }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-fg-border hover:bg-fg-grey text-sm"
              >
                <div className="w-6 h-6 rounded-full bg-fg-navy text-white text-xs font-bold flex items-center justify-center">
                  {admin?.name?.charAt(0) || "A"}
                </div>
                <span className="hidden md:inline font-semibold text-fg-black max-w-[140px] truncate">
                  {admin?.name || "Admin"}
                </span>
              </button>
              {accountOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-fg-border rounded-lg shadow-xl p-2 z-40 text-sm">
                  <div className="px-3 py-2 border-b border-fg-border mb-1">
                    <div className="font-bold text-fg-black truncate">{admin?.name}</div>
                    <div className="text-xs text-fg-slate truncate">{admin?.email}</div>
                  </div>
                  <Link href="/settings" onClick={() => setAccountOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded hover:bg-fg-grey text-fg-black">
                    <Briefcase className="w-4 h-4" />
                    Settings &amp; Password
                  </Link>
                  <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-red-50 text-red-600 text-left">
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="font-heading text-2xl font-black uppercase tracking-wide text-fg-black">{title}</h1>
              {subtitle && <p className="text-sm text-fg-slate mt-0.5">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

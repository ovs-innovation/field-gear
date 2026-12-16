"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, LogOut, Menu, Palette, User, X } from "lucide-react";
import type { NavItemDTO } from "@field-gear/shared";
import { FieldGearLogo, WorldwideShippingBadge } from "@/components/BrandMark";
import { apiFetch } from "@/services/api";

interface NavCustomer {
  id: string;
  fullName: string;
  email: string;
  companyOrTeamName?: string;
}

export function Navbar({
  navItems,
  shippingText = "WORLDWIDE SHIPPING",
}: {
  navItems: NavItemDTO[];
  shippingText?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [customer, setCustomer] = useState<NavCustomer | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  const loadSession = useCallback(async () => {
    try {
      const res = await apiFetch("/api/customer/auth/me");
      if (!res.ok) {
        setCustomer(null);
        return;
      }
      const data = await res.json();
      setCustomer(data.customer || null);
    } catch {
      setCustomer(null);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession, pathname]);

  useEffect(() => {
    const onAuthChanged = () => {
      loadSession();
    };
    const onDocClick = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    window.addEventListener("fg-customer-auth-changed", onAuthChanged);
    window.addEventListener("storage", onAuthChanged);
    document.addEventListener("mousedown", onDocClick);
    return () => {
      window.removeEventListener("fg-customer-auth-changed", onAuthChanged);
      window.removeEventListener("storage", onAuthChanged);
      document.removeEventListener("mousedown", onDocClick);
    };
  }, [loadSession]);

  async function handleSignOut() {
    try {
      await apiFetch("/api/customer/auth/logout", { method: "POST" });
    } finally {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("fg_customer_token");
        window.dispatchEvent(new Event("fg-customer-auth-changed"));
        window.dispatchEvent(new Event("fg-customer-signout"));
      }
      setCustomer(null);
      setAccountOpen(false);
      setMobileOpen(false);
      if (pathname === "/account") {
        router.refresh();
      }
    }
  }

  const displayFirstName = customer?.fullName?.trim().split(/\s+/)[0] || "Account";
  const initialLetter = displayFirstName.charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-fg-border/80">
      <div className="fg-container h-16 lg:h-[76px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" aria-label="Field Gear Home">
            <FieldGearLogo variant="dark" />
          </Link>
          <WorldwideShippingBadge text={shippingText} className="hidden sm:inline-flex" />
        </div>

        <nav className="hidden xl:flex items-center gap-1" aria-label="Primary">
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <div
                key={item._id}
                className="relative group"
                onMouseEnter={() => item.hasDropdown && setOpenDropdown(item._id)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <Link
                  href={item.href}
                  className={`inline-flex items-center gap-1 px-3 py-2 text-[12px] font-bold uppercase tracking-[0.06em] rounded-[8px] transition-all whitespace-nowrap ${
                    item.isHighlight
                      ? "bg-fg-orange text-white hover:bg-fg-orange-hover px-4 shadow-sm"
                      : active
                        ? "text-fg-orange bg-fg-orange/5"
                        : "text-fg-black hover:text-fg-orange hover:bg-fg-grey/60"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.hasDropdown && <ChevronDown className="w-3.5 h-3.5" />}
                </Link>

                {item.hasDropdown &&
                  item.dropdownItems?.length > 0 &&
                  openDropdown === item._id && (
                    <div className="absolute left-0 top-full pt-2 w-72 z-50">
                      <div className="bg-white border border-fg-border rounded-[14px] shadow-2xl p-2 space-y-1">
                        {item.dropdownItems.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setOpenDropdown(null)}
                            className="block p-3 rounded-[10px] hover:bg-fg-grey transition-colors"
                          >
                            <div className="text-xs font-bold uppercase tracking-wider text-fg-black">
                              {sub.label}
                            </div>
                            {sub.description && (
                              <div className="text-xs text-fg-slate mt-0.5 leading-snug">
                                {sub.description}
                              </div>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/products"
            className="hidden md:inline-flex px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-fg-black hover:text-fg-orange transition-colors"
          >
            Catalogue
          </Link>
          {customer ? (
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-[10px] border border-fg-black/15 bg-fg-grey/60 hover:bg-fg-grey hover:border-fg-black text-xs font-bold uppercase tracking-wider text-fg-black transition-colors"
                aria-label={`Account menu for ${customer.fullName}`}
                aria-expanded={accountOpen}
              >
                <span className="w-6 h-6 rounded-[7px] bg-fg-orange text-white flex items-center justify-center text-[11px] font-extrabold shrink-0">
                  {initialLetter}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">{displayFirstName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-fg-slate hidden sm:inline" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 bg-white border border-fg-border rounded-[14px] shadow-2xl p-2 z-50">
                  <div className="px-3 py-2.5 border-b border-fg-border/70 mb-1">
                    <div className="text-xs font-bold text-fg-black truncate">{customer.fullName}</div>
                    <div className="text-[11px] text-fg-slate truncate">
                      {customer.companyOrTeamName || customer.email}
                    </div>
                  </div>
                  <Link
                    href="/account"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-[9px] text-xs font-semibold text-fg-black hover:bg-fg-grey transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-fg-orange" />
                    <span>Club Portal &amp; Enquiries</span>
                  </Link>
                  <Link
                    href="/design-your-kit"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-[9px] text-xs font-semibold text-fg-black hover:bg-fg-grey transition-colors"
                  >
                    <Palette className="w-3.5 h-3.5 text-fg-orange" />
                    <span>Design Studio</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[9px] text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors mt-1 border-t border-fg-border/70 pt-2.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-fg-border hover:border-fg-black hover:bg-fg-grey text-xs font-bold uppercase tracking-wider text-fg-black transition-colors"
              aria-label="Customer Account"
            >
              <User className="w-4 h-4" />
              <span className="hidden sm:inline">Account</span>
            </Link>
          )}
          <Link
            href="/design-your-kit"
            className="hidden sm:inline-flex xl:hidden fg-btn-primary px-4 py-2 text-xs"
          >
            Design Kit
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2.5 rounded-[10px] border border-fg-border text-fg-black hover:bg-fg-grey transition-colors"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            animate={prefersReducedMotion ? undefined : { opacity: 1, height: "auto" }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="xl:hidden overflow-hidden border-t border-fg-border bg-white"
          >
            <div className="px-4 py-4 space-y-2 max-h-[82vh] overflow-y-auto">
              <div className="pb-2">
                <WorldwideShippingBadge text={shippingText} />
              </div>
              {navItems.map((item) => (
                <div key={item._id} className="border-b border-fg-border/60 pb-2">
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block py-2 text-sm font-bold uppercase tracking-wider ${
                      item.isHighlight ? "text-fg-orange" : "text-fg-black"
                    }`}
                  >
                    {item.label}
                  </Link>
                  {item.hasDropdown && item.dropdownItems?.length > 0 && (
                    <div className="pl-3 space-y-1 pb-1">
                      {item.dropdownItems.map((sub) => (
                        <Link
                          key={sub.href}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1 text-xs font-medium text-fg-slate hover:text-fg-orange"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-3 space-y-2.5">
                {customer && (
                  <div className="flex items-center justify-between p-3 rounded-[10px] bg-fg-grey border border-fg-border">
                    <Link
                      href="/account"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 min-w-0"
                    >
                      <span className="w-7 h-7 rounded-[8px] bg-fg-orange text-white flex items-center justify-center text-xs font-extrabold shrink-0">
                        {initialLetter}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-fg-black truncate">{customer.fullName}</div>
                        <div className="text-[11px] text-fg-slate truncate">
                          {customer.companyOrTeamName || customer.email}
                        </div>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="px-2.5 py-1.5 rounded-[8px] text-[11px] font-bold text-red-600 hover:bg-red-50"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/products"
                    onClick={() => setMobileOpen(false)}
                    className="fg-btn-secondary py-3 text-xs text-center"
                  >
                    Explore Sportswear
                  </Link>
                  <Link
                    href="/enquiry"
                    onClick={() => setMobileOpen(false)}
                    className="fg-btn-primary py-3 text-xs text-center"
                  >
                    Request Quote
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

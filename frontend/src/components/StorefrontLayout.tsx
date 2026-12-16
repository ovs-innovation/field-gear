import React from "react";
import type { NavItemDTO, SiteSettingsDTO } from "@field-gear/shared";
import { safeServerApiGet } from "@/services/api";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { FloatingActions } from "./FloatingActions";

interface LayoutResponse {
  settings: SiteSettingsDTO | null;
  headerNav: NavItemDTO[];
  footerExplore: NavItemDTO[];
  footerSports: NavItemDTO[];
  footerSupport: NavItemDTO[];
}

export async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await safeServerApiGet<LayoutResponse>("/api/public/layout", {
    settings: null,
    headerNav: [],
    footerExplore: [],
    footerSports: [],
    footerSupport: [],
  });

  return (
    <div className="min-h-screen flex flex-col bg-white text-fg-black">
      <Navbar
        navItems={data.headerNav}
        shippingText={data.settings?.worldwideShippingBadgeText}
      />
      <main className="flex-1">{children}</main>
      <Footer
        exploreLinks={data.footerExplore}
        sportsLinks={data.footerSports}
        supportLinks={data.footerSupport}
        settings={data.settings}
      />
      <FloatingActions
        whatsappNumber={data.settings?.contact?.whatsappNumber}
        whatsappMessage={data.settings?.contact?.whatsappDefaultMessage}
      />
    </div>
  );
}

import React from "react";
import type { SiteSettingsDTO } from "@field-gear/shared";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { ContactClient } from "@/components/ContactClient";
import { safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Field Gear",
  description:
    "Connect with Field Gear for custom teamwear, schools, leagues, corporate gifting and factory enquiries.",
};

export default async function ContactPage() {
  const layout = await safeServerApiGet<{ settings: SiteSettingsDTO | null }>(
    "/api/public/layout",
    { settings: null }
  );

  return (
    <StorefrontLayout>
      <section className="relative bg-fg-black text-white py-14 border-b border-white/10 overflow-hidden">
        <img
          src="/media/categories/corporate-uniform.webp"
          alt="Contact Field Gear account team"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/95 via-[#0B0B0C]/80 to-transparent" />
        <div className="fg-container relative z-10">
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-fg-orange mb-1">
            Worldwide Shipping • Dedicated Account Managers
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl font-black uppercase">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-[65ch] mt-2">
            Speak with our sportswear team regarding custom club kits, university uniforms, corporate gifting or league partnerships.
          </p>
        </div>
      </section>

      <ContactClient contact={layout.settings?.contact || {}} />
    </StorefrontLayout>
  );
}

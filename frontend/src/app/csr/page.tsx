import React from "react";
import Link from "next/link";
import { Leaf, HeartHandshake } from "lucide-react";
import { StorefrontLayout } from "@/components/StorefrontLayout";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "CSR — Sustainability & Community Sport",
  description:
    "Field Gear's commitment to responsible material sourcing (Repreve recycled fibres, Tencel, organic cotton) and grassroots community sport.",
};

export default function CsrPage() {
  return (
    <StorefrontLayout>
      <section className="relative bg-fg-black text-white overflow-hidden">
        <img
          src="/media/sports/athletics.webp"
          alt="Community track and grassroots athletes"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/95 via-[#0B0B0C]/80 to-transparent" />
        <div className="fg-container relative z-10 py-16 lg:py-24 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-fg-orange/15 border border-fg-orange/40 text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-orange">
            <Leaf className="w-4 h-4" />
            Corporate Social Responsibility
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase max-w-3xl leading-[0.95]">
            Responsible Materials &amp; Grassroots Access
          </h1>
          <p className="text-base text-white/85 max-w-[65ch] leading-relaxed">
            Our technical material portfolio incorporates Repreve recycled yarns, botanical Tencel fibres and organic cotton alongside zero-minimum ordering for emerging community clubs.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-white">
        <div className="fg-container space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#F7F7F5] rounded-[24px] border border-fg-border p-8 space-y-4">
              <Leaf className="w-7 h-7 text-fg-orange" />
              <h2 className="font-sans text-2xl font-bold tracking-tight">Lower-Impact Performance Fabrics</h2>
              <p className="text-sm text-fg-slate leading-relaxed max-w-[65ch]">
                Clubs and schools can specify Repreve recycled polyester yarn, plant-based Tencel fibres and 100% organic cotton blends across match jerseys, training wear and corporate polos.
              </p>
              <div className="rounded-[18px] overflow-hidden border border-fg-border aspect-[16/10]">
                <img src="/media/manufacturing/textile-weave.webp" alt="Performance recycled textile yarn structure" loading="lazy" className="w-full h-full object-cover" />
              </div>
            </div>
            <div className="bg-[#F7F7F5] rounded-[24px] border border-fg-border p-8 space-y-4">
              <HeartHandshake className="w-7 h-7 text-fg-orange" />
              <h2 className="font-sans text-2xl font-bold tracking-tight">Community &amp; Youth Sports Support</h2>
              <p className="text-sm text-fg-slate leading-relaxed max-w-[65ch]">
                With no minimum order barrier*, grassroots clubs and youth academies access pro-grade sublimated teamwear and individual top-up kits regardless of squad size.
              </p>
              <div className="rounded-[18px] overflow-hidden border border-fg-border aspect-[16/10]">
                <img src="/media/sports/club-cricket.webp" alt="Community cricket match ground" loading="lazy" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>

          <div className="bg-fg-navy text-white rounded-[24px] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="font-sans text-2xl font-bold tracking-tight">Planning a Community Programme or Eco Kit Range?</h3>
              <p className="text-sm text-white/75 mt-1">Speak with our team about Repreve and organic cotton specifications.</p>
            </div>
            <Link href="/contact" className="fg-btn-primary px-6 py-3.5 text-xs shrink-0">
              Enquire About CSR &amp; Community Kitting
            </Link>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}

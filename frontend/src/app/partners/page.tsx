import React from "react";
import Link from "next/link";
import { CheckCircle2, Layers } from "lucide-react";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { resolveMediaUrl, safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Technical Material Partners & Performance Fabrics",
  description:
    "Explore Field Gear's technical fabric & trim specifications including Invista, Lycra, 3M, Repreve, Roica, Tencel, Organic Cotton and YKK.",
};

const MATERIAL_PILLARS = [
  {
    title: "Moisture Management & Tensile Durability",
    brands: "INVISTA • REPREVE",
    summary: "High-tenacity engineered filament structures pull moisture away from the skin while maintaining jersey structure under intense match contact and laundering.",
    benefits: ["Rapid sweat dispersion during 90-minute fixtures", "Abrasion-resistant weft knitting", "Recycled polyester yarn options via Repreve"],
  },
  {
    title: "4-Way Elastic Stretch & Shape Recovery",
    brands: "LYCRA • ROICA",
    summary: "Precision elastane integration ensures contoured athletic fits snap back smoothly without bagging across shoulder seams and side gussets.",
    benefits: ["Unrestricted sprint and bowling arm motion", "Zero shoulder seam restriction", "Consistent tension across S to 4XL sizing"],
  },
  {
    title: "Visibility, Natural Breathability & Hardware",
    brands: "3M • Tencel • Organic Cotton • YKK",
    summary: "Botanical cooling comfort for training & corporate polos paired with reflective 3M safety finishes and precision YKK zip closures.",
    benefits: ["Cool-touch botanical fibres for warm climates", "Reflective accents for dusk pitch runs", "Heavy-duty lockable track jacket zips"],
  },
];

export default async function PartnersPage() {
  const data = await safeServerApiGet<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    technicalPartners: any[];
  }>("/api/public/homepage", { technicalPartners: [] });

  return (
    <StorefrontLayout>
      <section className="relative bg-fg-navy text-white overflow-hidden">
        <img
          src="/media/manufacturing/textile-weave.webp"
          alt="Technical sportswear textile macro weave"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/95 via-[#0B1F3A]/85 to-transparent" />
        <div className="fg-container relative z-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-fg-orange/15 border border-fg-orange/50 text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-orange">
              <Layers className="w-3.5 h-3.5" />
              <span>Performance Fabrics &amp; Hardware</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[0.95]">
              Our Technical &amp; Material Partners
            </h1>
            <p className="text-sm sm:text-base text-white/80 max-w-[60ch] leading-relaxed">
              Every Field Gear garment integrates verified technical fibres, four-way stretch yarns, natural botanical blends and precision hardware tailored to each sport discipline.
            </p>
          </div>
          <div className="lg:col-span-5 hidden lg:block">
            <div className="rounded-[28px] overflow-hidden border border-white/15 aspect-[16/10] shadow-2xl">
              <img
                src="/media/products/cricket-jersey-detail.webp"
                alt="Cricket jersey breathable mesh gusset detail"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="technical" className="py-16 lg:py-20 bg-white">
        <div className="fg-container space-y-10">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
              Certified Yarns &amp; Trims
            </span>
            <h2 className="font-sans text-3xl font-bold tracking-tight mt-1">
              Technical Material Partner Directory
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.technicalPartners.map((tp) => {
              const hasRealLogo = tp.logoUrl && !String(tp.logoUrl).startsWith("data:image/svg+xml");
              return (
                <div key={tp._id} className="bg-[#F7F7F5] rounded-[24px] border border-fg-border p-6 flex flex-col justify-between">
                  <div>
                    <div className="h-14 flex items-center justify-between border-b border-fg-border pb-4 mb-4">
                      {hasRealLogo ? (
                        <img src={resolveMediaUrl(tp.logoUrl)} alt={tp.name} className="max-h-11 max-w-[160px] object-contain" />
                      ) : (
                        <span className="font-sans text-xl font-extrabold tracking-tight text-fg-black">
                          {tp.name}
                        </span>
                      )}
                      <span className="w-2 h-2 rounded-full bg-fg-orange" />
                    </div>
                    <div className="text-[11px] font-semibold text-fg-orange uppercase tracking-wider">{tp.materialOrTech}</div>
                    <p className="text-sm text-fg-slate mt-2 leading-relaxed">{tp.shortDescription}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Deep-Dive Individual Material Benefit Pillars */}
      <section className="py-16 lg:py-20 bg-[#F7F7F5] border-t border-fg-border">
        <div className="fg-container space-y-8">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
              Engineering Breakdown
            </span>
            <h2 className="font-sans text-3xl font-bold tracking-tight mt-1">
              Material Performance by Function
            </h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {MATERIAL_PILLARS.map((pillar) => (
              <div key={pillar.title} className="bg-white rounded-[24px] border border-fg-border p-7 space-y-4">
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-orange">
                  {pillar.brands}
                </div>
                <h3 className="font-sans text-xl font-bold tracking-tight text-fg-black">{pillar.title}</h3>
                <p className="text-sm text-fg-slate leading-relaxed">{pillar.summary}</p>
                <ul className="space-y-2 pt-2 border-t border-fg-border/70">
                  {pillar.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs text-fg-black/85">
                      <CheckCircle2 className="w-4 h-4 text-fg-orange shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="teams" className="py-16 bg-white border-t border-fg-border">
        <div className="fg-container flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight">Become a Field Gear Team Partner</h2>
            <p className="text-sm text-fg-slate mt-1 max-w-[60ch]">
              Clubs, universities and federations receive dedicated account management, fabric guidance and free kit mock-ups.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/design-your-kit" className="fg-btn-primary px-6 py-3.5 text-xs">Design Your Kit</Link>
            <Link href="/contact" className="fg-btn-secondary px-6 py-3.5 text-xs">Contact Us</Link>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}

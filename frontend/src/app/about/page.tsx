import React from "react";
import Link from "next/link";
import { CheckCircle2, Globe2, Palette, ShieldCheck } from "lucide-react";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { resolveMediaUrl, safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Us",
  description:
    "Custom team kits for every sport since 2016. Learn about Field Gear's sportswear expertise, manufacturing workflow and business commitments.",
};

export default async function AboutPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = await safeServerApiGet<{ sectionMap: Record<string, any> }>(
    "/api/public/homepage",
    { sectionMap: {} }
  );
  const turf = data.sectionMap.performance_turf;
  const factory = data.sectionMap.factory;
  const better = data.sectionMap.better_than_best;

  return (
    <StorefrontLayout>
      <section className="relative bg-fg-navy text-white overflow-hidden">
        <img
          src={resolveMediaUrl(turf?.imageUrl || "/media/hero/hero-football-wide.webp")}
          alt="Field Gear Performance Teamwear"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/95 via-[#0B1F3A]/85 to-[#0B0B0C]/65" />
        <div className="fg-container relative z-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex px-3.5 py-1 rounded-full bg-fg-orange/15 border border-fg-orange/50 text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-orange">
              Since 2016 • Forever Win
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[0.95]">
              Brands Are Built Where It Matters Most — On The Field
            </h1>
            <p className="text-base text-white/85 max-w-[58ch] leading-relaxed">
              Custom team kits for every sport. Designed, engineered and delivered by Fieldgear across England, South Africa and international sporting federations.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/design-your-kit" className="fg-btn-primary px-6 py-3 text-xs">
                <Palette className="w-4 h-4" />
                Design Your Kit
              </Link>
              <Link href="/products" className="inline-flex items-center px-5 py-3 rounded-[10px] border border-white/60 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white hover:text-fg-black transition-colors">
                Explore Catalogue
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 hidden lg:block">
            <div className="rounded-[28px] overflow-hidden border border-white/15 aspect-[16/11] shadow-2xl">
              <img
                src="/media/gallery/earned-on-field.webp"
                alt="Rugby athletes competing on stadium turf"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Story & Capabilities Split */}
      <section className="py-16 lg:py-20 bg-white border-b border-fg-border">
        <div className="fg-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
              International Sportswear Partner
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-tight">
              Built for Clubs, Universities &amp; Professional Leagues
            </h2>
            <p className="text-sm sm:text-base text-fg-slate leading-relaxed max-w-[60ch]">
              Field Gear combines technical yarn partnerships, bespoke 2D kit customisation and dedicated account specialists so clubs of any size receive consistent colours, accurate grading from youth through adult 4XL, and transparent quotation workflows.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-[18px] bg-[#F7F7F5] border border-fg-border space-y-1.5">
                <Globe2 className="w-5 h-5 text-fg-orange" />
                <div className="font-bold text-sm">England &amp; South Africa Reach</div>
                <p className="text-xs text-fg-slate leading-relaxed">Tracked international dispatch serving clubs, schools and leagues across 15+ countries.</p>
              </div>
              <div className="p-4 rounded-[18px] bg-[#F7F7F5] border border-fg-border space-y-1.5">
                <ShieldCheck className="w-5 h-5 text-fg-orange" />
                <div className="font-bold text-sm">Technical Material Specs</div>
                <p className="text-xs text-fg-slate leading-relaxed">Invista, Lycra, 3M, Repreve, Roica, Tencel, Organic Cotton and YKK hardware options.</p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-[28px] overflow-hidden border border-fg-border aspect-[16/10] bg-fg-grey shadow-lg">
              <img
                src="/media/sports/club-cricket.webp"
                alt="English cricket club squad preparing for match play"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {turf?.items && (
        <section className="py-16 bg-[#F7F7F5] border-b border-fg-border">
          <div className="fg-container grid grid-cols-2 lg:grid-cols-4 gap-5">
            {turf.items.map((stat: { id: string; value: string; label: string }) => (
              <div key={stat.id || stat.label} className="p-6 sm:p-7 rounded-[24px] bg-white border border-fg-border">
                <div className="w-8 h-1 rounded-full bg-fg-orange mb-3" />
                <div className="font-heading text-4xl font-extrabold text-fg-black">{stat.value}</div>
                <div className="text-xs font-semibold uppercase tracking-wider text-fg-navy mt-2">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {factory?.items && (
        <section className="py-16 lg:py-20 bg-white border-b border-fg-border">
          <div className="fg-container space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-7">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                  8-Stage Workflow
                </span>
                <h2 className="font-sans text-3xl sm:text-4xl font-bold tracking-[-0.025em] mt-1">
                  Garment Production &amp; Craft Process
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm text-fg-slate leading-relaxed">
                Every stage from fabric selection and digital artwork proofing to quality checking and player-tagged packaging.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-[28px] overflow-hidden border border-fg-border aspect-[16/10] bg-fg-black">
                <img src="/media/manufacturing/textile-weave.webp" alt="Performance textile weave inspection" loading="lazy" className="w-full h-full object-cover" />
              </div>
              <div className="rounded-[28px] overflow-hidden border border-fg-border aspect-[16/10] bg-fg-black">
                <img src="/media/manufacturing/stitching-detail.webp" alt="Precision garment stitching craft" loading="lazy" className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {factory.items.map((st: { step: string; title: string; detail: string }) => (
                <div key={st.step} className="bg-[#F7F7F5] p-5 rounded-[18px] border border-fg-border">
                  <div className="font-heading text-2xl font-extrabold text-fg-orange">{st.step}</div>
                  <h3 className="font-sans text-base font-bold mt-1">{st.title}</h3>
                  <p className="text-xs text-fg-slate mt-1.5 leading-relaxed">{st.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {better?.items && (
        <section className="py-16 bg-fg-black text-white">
          <div className="fg-container space-y-8">
            <h2 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight">Core Service Advantages</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {better.items.map((b: { id: string; title: string; note?: string }) => (
                <div key={b.id || b.title} className="p-5 rounded-[18px] bg-white/[0.04] border border-white/15 space-y-2">
                  <CheckCircle2 className="w-5 h-5 text-fg-orange" />
                  <div className="font-sans text-sm font-bold leading-snug">{b.title}</div>
                  {b.note && <p className="text-xs text-white/60 leading-relaxed">{b.note}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-16 bg-white text-center">
        <div className="fg-container space-y-5">
          <h2 className="font-sans text-3xl font-bold tracking-tight">Ready to kit out your squad?</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/design-your-kit" className="fg-btn-primary px-7 py-3.5 text-xs">Design Your Kit</Link>
            <Link href="/enquiry" className="fg-btn-secondary px-7 py-3.5 text-xs">Request Quotation</Link>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}

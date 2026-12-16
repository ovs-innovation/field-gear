import React from "react";
import Link from "next/link";
import { Award, Trophy } from "lucide-react";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { resolveMediaUrl, safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Collaborations & Sponsorships",
  description:
    "Explore Field Gear league sponsorships, federation collaborations and team kitting partners.",
};

export default async function CollaborationsPage() {
  const data = await safeServerApiGet<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    eliteCollaborations: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    teamKittingPartners: any[];
  }>("/api/public/homepage", {
    eliteCollaborations: [],
    teamKittingPartners: [],
  });

  return (
    <StorefrontLayout>
      <section className="relative bg-fg-black text-white overflow-hidden">
        <img
          src="/media/categories/events-league-management.webp"
          alt="Championship floodlit stadium league collaborations"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/95 via-[#0B0B0C]/80 to-transparent" />
        <div className="fg-container relative z-10 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-fg-orange/15 border border-fg-orange/50 text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-orange">
              <Trophy className="w-3.5 h-3.5" />
              <span>Leagues, Federations &amp; Pro Teams</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[0.95]">
              Elite Collaborations &amp; Sponsorships
            </h1>
            <p className="text-sm sm:text-base text-white/80 max-w-[58ch] leading-relaxed">
              Multi-team tournament kitting, televised championship uniforms and institutional federation partnerships managed directly inside the Field Gear platform.
            </p>
          </div>
          <div className="lg:col-span-5 hidden lg:block">
            <div className="rounded-[28px] overflow-hidden border border-white/15 aspect-[16/10] shadow-2xl">
              <img
                src="/media/hero/hero-football-wide.webp"
                alt="League teams taking to floodlit pitch"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-white">
        <div className="fg-container space-y-16">
          <div>
            <div className="mb-8">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                League &amp; Federation Programmes
              </span>
              <h2 className="font-sans text-3xl font-bold tracking-tight mt-1">
                Elite Collaborations &amp; Tournaments
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {data.eliteCollaborations.map((p, idx) => {
                const hasRealLogo = p.logoUrl && !String(p.logoUrl).startsWith("data:image/svg+xml");
                return (
                  <div key={p._id} className="bg-[#F7F7F5] border border-fg-border rounded-[24px] p-6 flex flex-col justify-between min-h-[195px]">
                    {hasRealLogo ? (
                      <>
                        <div className="h-24 flex items-center justify-center bg-white rounded-[14px] p-3 border border-fg-border">
                          <img src={resolveMediaUrl(p.logoUrl)} alt={p.name} className="max-h-18 w-full object-contain" />
                        </div>
                        <div className="pt-4">
                          <div className="font-bold text-sm text-fg-black">{p.name}</div>
                          {p.sport && <div className="text-[11px] text-fg-orange font-semibold uppercase mt-0.5">{p.sport}</div>}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-fg-orange">
                            {p.sport || "Federation"}
                          </span>
                          <span className="font-heading text-lg font-extrabold text-fg-border">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <div>
                          <div className="font-sans text-lg font-bold tracking-tight text-fg-black leading-snug">{p.name}</div>
                          {p.description && <p className="text-xs text-fg-slate mt-1.5 leading-relaxed">{p.description}</p>}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Match Photography Trio */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-[24px] overflow-hidden border border-fg-border aspect-[16/10] bg-fg-black">
              <img src="/media/sports/hockey.webp" alt="Astroturf tournament hockey action" loading="lazy" className="w-full h-full object-cover" />
            </div>
            <div className="rounded-[24px] overflow-hidden border border-fg-border aspect-[16/10] bg-fg-black">
              <img src="/media/sports/volleyball.webp" alt="Indoor volleyball championship action" loading="lazy" className="w-full h-full object-cover" />
            </div>
            <div className="rounded-[24px] overflow-hidden border border-fg-border aspect-[16/10] bg-fg-black">
              <img src="/media/sports/rugby.webp" alt="Contact rugby match kit intensity" loading="lazy" className="w-full h-full object-cover" />
            </div>
          </div>

          <div className="pt-8 border-t border-fg-border">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange mb-1">
              <Award className="w-3.5 h-3.5" />
              <span>Team Kitting Roster</span>
            </div>
            <h2 className="font-sans text-3xl font-bold tracking-tight mb-6">Team Kitting Partners</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.teamKittingPartners.map((p) => {
                const hasRealLogo = p.logoUrl && !String(p.logoUrl).startsWith("data:image/svg+xml");
                return (
                  <div key={p._id} className="bg-fg-black text-white border border-white/10 rounded-[24px] p-6 flex flex-col justify-between min-h-[155px]">
                    {hasRealLogo ? (
                      <div className="bg-white rounded-[12px] p-3 h-20 flex items-center justify-center mb-4">
                        <img src={resolveMediaUrl(p.logoUrl)} alt={p.name} className="max-h-14 w-full object-contain" />
                      </div>
                    ) : (
                      <div className="w-8 h-1 rounded-full bg-fg-orange mb-3" />
                    )}
                    <div>
                      {p.sport && <div className="text-[11px] text-fg-orange font-semibold uppercase tracking-wider">{p.sport}</div>}
                      <div className="font-sans text-lg font-bold text-white mt-1">{p.name}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#F7F7F5] rounded-[24px] border border-fg-border p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h3 className="font-sans text-2xl font-bold tracking-tight">Planning a League or Championship?</h3>
              <p className="text-sm text-fg-slate mt-1 max-w-[55ch]">
                Discuss end-to-end tournament kitting, match officials apparel and multi-team logistics with our partnerships team.
              </p>
            </div>
            <Link href="/contact" className="fg-btn-primary px-6 py-3.5 text-xs shrink-0">Discuss League Partnership</Link>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}

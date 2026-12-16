import React from "react";
import Link from "next/link";
import { GraduationCap, CheckCircle2, Palette, Send } from "lucide-react";
import { StorefrontLayout } from "@/components/StorefrontLayout";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Education — Schools, Colleges & University Sportswear",
  description:
    "Custom school PE uniforms, house shirts, rugby/cricket/netball/hockey varsity kits and university sportswear.",
};

export default function EducationPage() {
  return (
    <StorefrontLayout>
      <section className="bg-fg-navy text-white py-16 lg:py-24">
        <div className="fg-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-fg-orange/15 border border-fg-orange/40 text-[11px] font-semibold uppercase tracking-[0.16em] text-fg-orange">
              <GraduationCap className="w-4 h-4" />
              <span>Schools • Colleges • Universities</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase leading-[0.95]">
              Education Sportswear &amp; Institutional Teamwear
            </h1>
            <p className="text-base text-white/85 max-w-[60ch] leading-relaxed">
              Built for primary schools, sixth forms, academies and universities across England, South Africa and international campuses. Consistent colour matching across every academic year with flexible re-order quantities.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/design-your-kit" className="fg-btn-primary px-6 py-3.5 text-xs">
                <Palette className="w-4 h-4" />
                Design School / Varsity Kit
              </Link>
              <Link
                href="/enquiry?category=Education"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[10px] border border-white text-white font-bold uppercase text-xs hover:bg-white hover:text-fg-black transition-colors"
              >
                <Send className="w-4 h-4" />
                Request Education Quotation
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[28px] overflow-hidden border border-white/15 aspect-[16/11] bg-fg-black shadow-2xl">
              <img
                src="/media/gallery/varsity-campus.webp"
                alt="University and school sports teams on campus turf"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-20 bg-white">
        <div className="fg-container space-y-10">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
              Institutional Supply
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl font-bold tracking-tight mt-1">
              Coordinated Kits From Prep to First XI
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "PE Kits & House Shirts",
                points: [
                  "Colour-locked school crests and house stripes",
                  "Durable wash-tested Invista & cotton blends",
                  "Youth & junior sizes through senior adult",
                ],
              },
              {
                title: "1st XI & Varsity Match Kits",
                points: [
                  "Cricket, Football, Rugby, Hockey, Netball & Athletics",
                  "Custom player numbers & squad name rosters",
                  "Complimentary digital mock-ups before sign-off",
                ],
              },
              {
                title: "Dedicated School Account Desk",
                points: [
                  "Single account manager for annual kit replenishment",
                  "Staff coachwear, jackets & match-day tracksuits",
                  "Worldwide shipping directly to campus",
                ],
              },
            ].map((card) => (
              <div key={card.title} className="bg-[#F7F7F5] rounded-[24px] border border-fg-border p-7 space-y-4">
                <h3 className="font-sans text-xl font-bold tracking-tight">{card.title}</h3>
                <ul className="space-y-2.5 text-sm text-fg-black">
                  {card.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-fg-orange shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="relative rounded-[24px] overflow-hidden border border-fg-border aspect-[16/10] bg-fg-black">
              <img src="/media/sports/hockey.webp" alt="School astroturf field hockey competition" loading="lazy" className="w-full h-full object-cover" />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 to-transparent p-5 text-white">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-orange">Hockey &amp; Netball</div>
                <div className="font-sans text-lg font-bold">School &amp; College Turf Squads</div>
              </div>
            </div>
            <div className="relative rounded-[24px] overflow-hidden border border-fg-border aspect-[16/10] bg-fg-black">
              <img src="/media/products/training-tracksuit.webp" alt="University and school travel tracksuit set" loading="lazy" className="w-full h-full object-cover" />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 to-transparent p-5 text-white">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-orange">Travel &amp; Staff</div>
                <div className="font-sans text-lg font-bold">Varsity Tracksuits &amp; Outerwear</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}

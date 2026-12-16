"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Layers,
  Package,
  PenTool,
  Play,
  Shirt,
  Sparkles,
  Truck,
  UserCheck,
  X,
} from "lucide-react";
import type { PublicProductDTO } from "@field-gear/shared";
import { ProductCard } from "@/components/ProductCard";
import { resolveMediaUrl } from "@/services/api";

interface HomepageViewProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sectionMap: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  eliteCollaborations: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  teamKittingPartners: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  technicalPartners: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  weDeliverCategories: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  testimonials: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  factoryImages: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  leagueActionImages: any[];
  featuredProducts: PublicProductDTO[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sports?: any[];
}

function ValueIcon({ name }: { name?: string }) {
  switch (name) {
    case "truck":
      return <Truck className="w-5 h-5 text-white" />;
    case "user-check":
      return <UserCheck className="w-5 h-5 text-white" />;
    case "package":
      return <Package className="w-5 h-5 text-white" />;
    case "pen-tool":
      return <PenTool className="w-5 h-5 text-white" />;
    default:
      return <Shirt className="w-5 h-5 text-white" />;
  }
}

const DEFAULT_SPORTS_SHOWCASE = [
  { name: "Cricket", slug: "cricket", description: "Breathable Invista match whites, T20 jerseys & training layers.", imageUrl: "/media/sports/cricket.webp" },
  { name: "Football", slug: "football", description: "Featherweight sublimated squad kits and rain-ready match jackets.", imageUrl: "/media/sports/football.webp" },
  { name: "Rugby", slug: "rugby", description: "Triple-stitched ripstop contact jerseys built for match intensity.", imageUrl: "/media/sports/rugby.webp" },
  { name: "Basketball", slug: "basketball", description: "Articulated indoor court singlets and warm-up outerwear.", imageUrl: "/media/sports/basketball.webp" },
  { name: "Volleyball", slug: "volleyball", description: "High-stretch articulated tops and libero match apparel.", imageUrl: "/media/sports/volleyball.webp" },
  { name: "Hockey", slug: "hockey", description: "Astroturf club shirts, skorts and varsity team strips.", imageUrl: "/media/sports/hockey.webp" },
  { name: "Athletics", slug: "athletics", description: "Race singlets, split track shorts and velocity compression.", imageUrl: "/media/sports/athletics.webp" },
  { name: "Martial Arts", slug: "martial-arts", description: "Reinforced grappling rash guards and academy competition kits.", imageUrl: "/media/sports/martial-arts.webp" },
  { name: "Other Sports", slug: "multi-sport", description: "Kabaddi, netball, shooting, corporate leagues & tournament packs.", imageUrl: "/media/sports/multi-sport.webp" },
];

export function HomepageView({
  sectionMap,
  eliteCollaborations,
  teamKittingPartners,
  technicalPartners,
  weDeliverCategories,
  testimonials,
  factoryImages,
  leagueActionImages,
  featuredProducts,
  sports = [],
}: HomepageViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [activeFactoryIdx, setActiveFactoryIdx] = useState(0);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [activeVideo, setActiveVideo] = useState<any | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const collabTrackRef = useRef<HTMLDivElement | null>(null);
  const partnerTrackRef = useRef<HTMLDivElement | null>(null);

  const hero = sectionMap.hero;
  const heroSlides =
    hero?.items && hero.items.length > 0
      ? hero.items
      : [
          {
            id: "default-1",
            sport: "Football & Multi-Sport",
            headline: "YOUR SPORT.\nYOUR TEAM.\nYOUR IDENTITY.",
            caption:
              "Custom teamwear designed around your identity, your colours and your performance.",
            imageUrl: "/media/hero/hero-football-wide.webp",
            mobileImageUrl: "/media/hero/hero-mobile-portrait.webp",
          },
        ];

  const currentSlide = heroSlides[heroIndex % heroSlides.length];
  const heroDesktopImg =
    currentSlide.imageUrl || hero?.imageUrl || "/media/hero/hero-football-wide.webp";
  const heroMobileImg =
    currentSlide.mobileImageUrl || heroDesktopImg || "/media/hero/hero-mobile-portrait.webp";

  const better = sectionMap.better_than_best;
  const turf = sectionMap.performance_turf;
  const factory = sectionMap.factory;
  const comparison = sectionMap.comparison;
  const techSec = sectionMap.technical_partners;
  const deliverSec = sectionMap.we_deliver;
  const testSec = sectionMap.testimonials;
  const leagueSec = sectionMap.league_actions;
  const exploreSportsSec = sectionMap.explore_sports;
  const finalCta = sectionMap.final_cta;

  // Build 9-sport showcase from DB sports when present, merged with clean defaults
  const sportsBySlug = new Map(sports.map((s) => [s.slug, s]));
  const exploreSportsCards = DEFAULT_SPORTS_SHOWCASE.map((def) => {
    const db = sportsBySlug.get(def.slug);
    return {
      slug: def.slug,
      name: db?.name || def.name,
      description: db?.description || def.description,
      imageUrl: db?.imageUrl && !String(db.imageUrl).startsWith("data:image/svg+xml") ? db.imageUrl : def.imageUrl,
    };
  });

  // Never show dev placeholders publicly on testimonials
  const verifiedTestimonials = (testimonials || []).filter(
    (t) =>
      !t.isPlaceholder &&
      t.personName &&
      !String(t.personName).includes("[") &&
      !String(t.quote || "").toLowerCase().includes("placeholder")
  );

  const realFactoryPhotos = (factoryImages || []).filter(
    (img) =>
      !img.isPlaceholder &&
      img.imageUrl &&
      !String(img.imageUrl).startsWith("data:image/svg+xml")
  );
  const factorySteps: { step: string; title: string; detail: string }[] = factory?.items || [];
  const activeStep = factorySteps[activeFactoryIdx] || factorySteps[0];

  const fadeProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.12 },
        transition: { duration: 0.48, ease: "easeOut" as const },
      };

  useEffect(() => {
    if (heroSlides.length <= 1 || prefersReducedMotion || isHeroHovered) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroSlides.length, prefersReducedMotion, isHeroHovered]);

  function scrollTrack(
    ref: React.RefObject<HTMLDivElement | null>,
    dir: "left" | "right"
  ) {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir === "left" ? -360 : 360, behavior: "smooth" });
  }

  return (
    <div>
      {/* SECTION 01 — EDITORIAL SPORTS HERO SLIDER (IMAGE-ONLY SCROLL) */}
      {hero?.isVisible !== false && (
        <section
          className="relative bg-fg-black text-white overflow-hidden"
          onMouseEnter={() => setIsHeroHovered(true)}
          onMouseLeave={() => setIsHeroHovered(false)}
        >
          <div className="relative min-h-[600px] sm:min-h-[640px] lg:min-h-[700px] flex items-end lg:items-center bg-fg-black">
            <motion.div
              key={currentSlide.id || heroIndex}
              initial={prefersReducedMotion ? false : { opacity: 0.35 }}
              animate={{ opacity: 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <img
                src={resolveMediaUrl(heroDesktopImg)}
                alt={currentSlide.sport || "Field Gear Campaign"}
                className="hidden md:block w-full h-full object-cover object-[center_18%]"
              />
              <img
                src={resolveMediaUrl(heroMobileImg)}
                alt={currentSlide.sport || "Field Gear Mobile Campaign"}
                className="block md:hidden w-full h-full object-cover object-top"
              />
            </motion.div>

            <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/90 via-[#0B0B0C]/45 to-transparent" />
            <div className="md:hidden absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/50 to-[#0B0B0C]/20" />

            <div className="fg-container relative z-10 pt-28 pb-20 lg:py-24">
              <div className="max-w-3xl space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-fg-black/75 backdrop-blur-md border border-fg-orange/55 text-white text-[11px] font-semibold uppercase tracking-[0.18em]">
                  <span className="w-2 h-2 rounded-full bg-fg-orange animate-pulse" />
                  <span>{currentSlide.sport || "Custom Performance Teamwear"}</span>
                </div>

                <h1 className="font-heading text-5xl sm:text-6xl lg:text-[74px] font-extrabold uppercase leading-[0.94] tracking-[0.015em] whitespace-pre-line drop-shadow-sm">
                  {currentSlide.headline || hero?.title || "YOUR SPORT.\nYOUR TEAM.\nYOUR IDENTITY."}
                </h1>

                <p className="text-sm sm:text-base lg:text-lg text-white/85 max-w-[50ch] leading-relaxed">
                  {currentSlide.caption ||
                    hero?.subtitle ||
                    "Custom teamwear designed around your identity, your colours and your performance."}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link href={hero?.ctaPrimaryHref || "/design-your-kit"} className="fg-btn-primary px-7 py-3.5 text-sm">
                    <span>{hero?.ctaPrimaryLabel || "DESIGN YOUR KIT"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={hero?.ctaSecondaryHref || "/products"}
                    className="inline-flex items-center justify-center px-6 py-3.5 rounded-[10px] border border-white/80 bg-black/30 backdrop-blur-sm text-white font-bold uppercase tracking-[0.06em] text-sm hover:bg-white hover:text-fg-black transition-colors"
                  >
                    {hero?.ctaSecondaryLabel || "EXPLORE SPORTSWEAR"}
                  </Link>
                  <Link
                    href="/team-builder"
                    className="inline-flex items-center justify-center px-5 py-3.5 rounded-[10px] bg-white/10 backdrop-blur-sm text-white font-semibold text-xs sm:text-sm hover:bg-white/20 transition-colors"
                  >
                    Team Sizing Builder
                  </Link>
                </div>
              </div>
            </div>

            {heroSlides.length > 1 && (
              <div className="absolute bottom-5 left-0 right-0 z-10 fg-container flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 overflow-x-auto fg-no-scrollbar">
                  {heroSlides.map((s: { id?: string; sport?: string }, idx: number) => {
                    const active = idx === heroIndex % heroSlides.length;
                    return (
                      <button
                        key={s.id || idx}
                        onClick={() => setHeroIndex(idx)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap transition-all ${
                          active
                            ? "bg-fg-orange text-white shadow-md"
                            : "bg-black/55 backdrop-blur text-white/75 border border-white/15 hover:text-white"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")} {s.sport?.split(" ")[0] || "Kit"}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                    className="p-2 rounded-full bg-black/55 backdrop-blur border border-white/15 hover:bg-fg-orange text-white transition-colors"
                    aria-label="Previous hero slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setHeroIndex((prev) => (prev + 1) % heroSlides.length)}
                    className="p-2 rounded-full bg-black/55 backdrop-blur border border-white/15 hover:bg-fg-orange text-white transition-colors"
                    aria-label="Next hero slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 02 — EXPLORE SPORTS (SPIZED-INSPIRED EDITORIAL GRID) */}
      {exploreSportsSec?.isVisible !== false && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-white">
          <div className="fg-container">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange mb-2">
                  Sport-Specific Engineering
                </div>
                <h2 className="font-sans text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.08] text-fg-black">
                  {exploreSportsSec?.title || "Explore Sports"}
                </h2>
                <p className="text-sm sm:text-base text-fg-slate mt-2 max-w-[58ch]">
                  {exploreSportsSec?.subtitle ||
                    "Custom kits engineered for over 50 sports across schools, clubs, universities and national leagues."}
                </p>
              </div>
              <Link href="/products" className="fg-btn-secondary px-5 py-2.5 text-xs shrink-0">
                All Sportswear →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
              {exploreSportsCards.map((sp, idx) => {
                const spanClass =
                  idx === 0
                    ? "lg:col-span-6 lg:row-span-2 min-h-[300px] lg:min-h-[450px] rounded-[28px]"
                    : idx === 1
                      ? "lg:col-span-6 min-h-[215px] rounded-[24px]"
                      : idx <= 3
                        ? "lg:col-span-3 min-h-[215px] rounded-[24px]"
                        : idx === 4 || idx === 5
                          ? "lg:col-span-3 min-h-[230px] rounded-[24px]"
                          : "lg:col-span-2 min-h-[230px] rounded-[24px]";

                return (
                  <Link
                    key={sp.slug}
                    href={sp.slug === "multi-sport" ? "/products" : `/products?sport=${encodeURIComponent(sp.slug)}`}
                    className={`group relative overflow-hidden bg-fg-black border border-fg-border/50 block ${spanClass}`}
                  >
                    <img
                      src={resolveMediaUrl(sp.imageUrl)}
                      alt={sp.name}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/90 via-[#0B0B0C]/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <h3 className={`font-sans font-bold tracking-tight text-white ${idx === 0 ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"}`}>
                        {sp.name}
                      </h3>
                      {(idx <= 3 || idx === 0) && (
                        <p className="text-xs sm:text-sm text-white/80 mt-1 line-clamp-2 max-w-[40ch]">
                          {sp.description}
                        </p>
                      )}
                      <div className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-fg-orange">
                        <span>Explore</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </motion.section>
      )}

      {/* SECTION 03 — BETTER THAN YOUR BEST */}
      {better?.isVisible !== false && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-fg-grey/60 border-y border-fg-border">
          <div className="fg-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
              <div className="lg:col-span-7">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange mb-2">
                  The Field Gear Difference
                </div>
                <h2 className="font-sans text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.08] text-fg-black">
                  Better Than Your Best
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm sm:text-base text-fg-slate leading-relaxed">
                {better?.subtitle || "Five core Field Gear commitments across every custom kit order."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
              {(better?.items || []).map(
                (item: { id: string; icon?: string; title: string; note?: string }, idx: number) => (
                  <div
                    key={item.id || item.title}
                    className="group bg-white text-fg-black rounded-[24px] p-6 flex flex-col justify-between min-h-[215px] border border-fg-border hover:border-fg-black/40 hover:shadow-[0_18px_40px_-20px_rgba(11,11,12,0.16)] transition-all duration-300"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-11 h-11 rounded-full bg-fg-black group-hover:bg-fg-orange transition-colors flex items-center justify-center shrink-0">
                        <ValueIcon name={item.icon} />
                      </div>
                      <span className="font-heading text-xl font-extrabold text-fg-border group-hover:text-fg-orange transition-colors">
                        0{idx + 1}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-sans text-sm sm:text-[15px] font-bold tracking-tight leading-snug text-fg-black">
                        {item.title}
                      </h3>
                      {item.note && (
                        <p className="text-xs text-fg-slate mt-2 leading-relaxed">{item.note}</p>
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* SECTION 04 — FEATURED SPORTSWEAR (SPIZED-INSPIRED STUDIO CATALOGUE) */}
      {featuredProducts.length > 0 && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-white">
          <div className="fg-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                  Customisable Apparel Range
                </span>
                <h2 className="font-sans text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.08] mt-1">
                  Featured Sportswear
                </h2>
              </div>
              <Link href="/products" className="fg-btn-secondary px-6 py-3 text-xs shrink-0">
                Explore Full Catalogue
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {/* SECTION 05 — OUR PERFORMANCE (NAVY STORYTELLING + AMBIENT VIDEO) */}
      {turf?.isVisible !== false && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-fg-navy text-white relative overflow-hidden">
          <div className="fg-container space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-3">
                <div className="inline-flex items-center gap-2 text-fg-orange font-semibold uppercase tracking-[0.2em] text-xs">
                  <Sparkles className="w-4 h-4" />
                  <span>{turf?.badgeText || "since 2016"}</span>
                </div>
                <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] leading-[1.05]">
                  A Decade of Hard Core
                  <span className="block font-heading text-fg-orange uppercase text-5xl sm:text-6xl lg:text-[68px] my-1.5 tracking-normal leading-[0.95]">
                    PERFORMANCE
                  </span>
                  on the Turf
                </h2>
                <p className="text-sm sm:text-base text-white/75 max-w-[46ch] pt-2 leading-relaxed">
                  Supplying custom match kits and tournament apparel across England, South Africa and international sports arenas.
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="relative rounded-[28px] overflow-hidden border border-white/15 bg-fg-black aspect-[16/10] shadow-2xl">
                  {turf?.videoUrl && !prefersReducedMotion ? (
                    <video
                      src={resolveMediaUrl(turf.videoUrl)}
                      poster={resolveMediaUrl(turf?.imageUrl || "/media/gallery/turf-performance.webp")}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={resolveMediaUrl(turf?.imageUrl || "/media/gallery/turf-performance.webp")}
                      alt="Performance on the turf"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-fg-black/70 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs uppercase tracking-wider font-semibold text-white/90">
                    <span>Field-Proven Matchwear</span>
                    <span className="text-fg-orange">2016 — Present</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {(turf?.items || []).map(
                (stat: { id: string; value: string; label: string }) => (
                  <div
                    key={stat.id || stat.label}
                    className="rounded-[24px] border border-white/15 bg-white/[0.04] backdrop-blur p-6 sm:p-7 hover:border-fg-orange/70 transition-colors"
                  >
                    <div className="w-8 h-1 rounded-full bg-fg-orange mb-4" />
                    <div className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-none">
                      {stat.value}
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-white/75 mt-2.5">
                      {stat.label}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* SECTION 06 — ELITE COLLABORATIONS & SPONSORSHIPS (TYPOGRAPHIC OR VERIFIED LOGO — ZERO EMPTY BOXES) */}
      <motion.section {...fadeProps} className="py-16 lg:py-20 bg-white">
        <div className="fg-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                Leagues &amp; Federations
              </span>
              <h2 className="font-sans text-3xl sm:text-4xl font-bold tracking-[-0.025em] mt-1">
                Elite Collaborations &amp; Sponsorships
              </h2>
              <p className="text-sm text-fg-slate mt-1 max-w-[60ch]">
                {sectionMap.elite_collaborations?.subtitle || "Leagues, federations and championship partnerships."}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => scrollTrack(collabTrackRef, "left")}
                className="p-2.5 rounded-full border border-fg-border hover:border-fg-black hover:bg-fg-grey transition-colors"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollTrack(collabTrackRef, "right")}
                className="p-2.5 rounded-full border border-fg-border hover:border-fg-black hover:bg-fg-grey transition-colors"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <Link href="/collaborations" className="fg-btn-secondary px-4 py-2 text-xs ml-1">
                View All
              </Link>
            </div>
          </div>

          <div ref={collabTrackRef} className="flex gap-5 overflow-x-auto fg-no-scrollbar pb-2 snap-x">
            {eliteCollaborations.map((partner, idx) => {
              const hasUploadedLogo = partner.logoUrl && !String(partner.logoUrl).startsWith("data:image/svg+xml");
              return (
                <div
                  key={partner._id}
                  className="w-60 sm:w-64 shrink-0 snap-start bg-[#F7F7F5] border border-fg-border rounded-[24px] p-5 flex flex-col justify-between min-h-[190px] hover:bg-white hover:border-fg-black/40 hover:shadow-md transition-all"
                >
                  {hasUploadedLogo ? (
                    <>
                      <div className="h-24 flex items-center justify-center p-2">
                        <img
                          src={resolveMediaUrl(partner.logoUrl)}
                          alt={partner.name}
                          loading="lazy"
                          className="max-h-20 w-full object-contain"
                        />
                      </div>
                      <div className="pt-3 border-t border-fg-border/70">
                        <div className="text-sm font-bold text-fg-black leading-snug">{partner.name}</div>
                        {partner.sport && <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-orange mt-0.5">{partner.sport}</div>}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-orange">
                          {partner.sport || "Tournament"}
                        </span>
                        <span className="font-heading text-lg font-extrabold text-fg-border">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <div className="my-3">
                        <div className="font-sans text-lg font-bold tracking-tight text-fg-black leading-snug">
                          {partner.name}
                        </div>
                        {partner.description && (
                          <p className="text-xs text-fg-slate mt-1.5 line-clamp-2 leading-relaxed">
                            {partner.description}
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* SECTION 07 — TECHNICAL MATERIAL PARTNERS */}
      {techSec?.isVisible !== false && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-[#F7F7F5] border-y border-fg-border">
          <div className="fg-container space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                  Verified Fibres, Recovery Yarns &amp; Trims
                </span>
                <h2 className="font-sans text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.025em] leading-[1.08]">
                  Technical Material Partners
                </h2>
                <p className="text-sm sm:text-base text-fg-slate max-w-[54ch] leading-relaxed">
                  {techSec?.subtitle ||
                    "Every Field Gear garment is specified with globally recognised moisture management yarns, four-way elastane recovery and industrial hardware."}
                </p>
                <div className="pt-2">
                  <Link href="/partners#technical" className="fg-btn-secondary px-5 py-2.5 text-xs">
                    Explore Technical Materials →
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="rounded-[28px] overflow-hidden border border-fg-border aspect-[16/9] bg-fg-navy shadow-lg">
                  <img
                    src="/media/manufacturing/textile-weave.webp"
                    alt="High-tenacity technical performance fabric macro texture"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {technicalPartners.map((tp) => {
                const hasRealLogo = tp.logoUrl && !String(tp.logoUrl).startsWith("data:image/svg+xml");
                return (
                  <div
                    key={tp._id}
                    className="bg-white rounded-[24px] p-6 border border-fg-border flex flex-col justify-between hover:border-fg-black/40 hover:shadow-md transition-all"
                  >
                    <div>
                      <div className="h-14 flex items-center justify-between border-b border-fg-border/70 pb-4 mb-4">
                        {hasRealLogo ? (
                          <img
                            src={resolveMediaUrl(tp.logoUrl)}
                            alt={tp.name}
                            loading="lazy"
                            className="max-h-11 max-w-[160px] object-contain"
                          />
                        ) : (
                          <span className="font-sans text-xl font-extrabold tracking-[-0.02em] text-fg-black">
                            {tp.name}
                          </span>
                        )}
                        <span className="w-2 h-2 rounded-full bg-fg-orange shrink-0" />
                      </div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-orange mb-1.5">
                        {tp.materialOrTech}
                      </div>
                      <p className="text-sm text-fg-slate leading-relaxed">
                        {tp.shortDescription}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>
      )}

      {/* SECTION 08 — WE DELIVER (ALL 9 DIVISIONS) */}
      {deliverSec?.isVisible !== false && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-white">
          <div className="fg-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10">
              <div className="lg:col-span-7">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange mb-2">
                  Complete Solutions
                </div>
                <h2 className="font-sans text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] leading-[1.08]">
                  We Deliver Across 9 Divisions
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm sm:text-base text-fg-slate leading-relaxed">
                {deliverSec?.subtitle || "Select a dedicated division to explore custom capabilities and submit an enquiry."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {weDeliverCategories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/categories/${cat.slug}`}
                  className="group relative aspect-[23/25] rounded-[24px] overflow-hidden bg-fg-black border border-fg-border/50 shadow-sm hover:shadow-2xl transition-all duration-300 block"
                >
                  {cat.imageUrl && (
                    <img
                      src={resolveMediaUrl(cat.imageUrl)}
                      alt={cat.name}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/35 to-transparent" />

                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center group-hover:bg-fg-orange group-hover:border-fg-orange transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <div className="w-9 h-1 rounded-full bg-fg-orange mb-3 group-hover:w-14 transition-all duration-300" />
                    <h3 className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-white leading-tight">
                      {cat.name}
                    </h3>
                    {cat.shortTagline && (
                      <p className="text-xs sm:text-sm text-white/80 mt-1.5 line-clamp-2 leading-relaxed">
                        {cat.shortTagline}
                      </p>
                    )}
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-fg-orange">
                      <span>Explore Division</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {/* SECTION 09 — MANUFACTURING STORY */}
      {factory?.isVisible !== false && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-fg-grey/60 border-t border-fg-border">
          <div className="fg-container space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-7">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                  Precision Sportswear Production
                </span>
                <h2 className="font-sans text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.025em] mt-1">
                  Manufacturing Story
                </h2>
              </div>
              <p className="lg:col-span-5 text-sm sm:text-base text-fg-slate leading-relaxed">
                {factory?.subtitle}
              </p>
            </div>

            {realFactoryPhotos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {realFactoryPhotos.map((img) => (
                  <div
                    key={img._id}
                    className="relative rounded-[28px] overflow-hidden border border-fg-border bg-fg-black aspect-[16/10]"
                  >
                    <img
                      src={resolveMediaUrl(img.imageUrl)}
                      alt={img.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 to-transparent p-5 text-white">
                      <div className="font-bold text-base">{img.title}</div>
                      {img.caption && <div className="text-xs text-white/75 mt-0.5">{img.caption}</div>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-5 bg-fg-navy text-white rounded-[28px] p-7 sm:p-8 flex flex-col justify-between">
                  <div className="space-y-4">
                    <span className="inline-flex px-3 py-1 rounded-full bg-fg-orange text-white text-[11px] font-semibold uppercase tracking-widest">
                      Stage {activeStep?.step || "01"} / 08
                    </span>
                    <h3 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight">
                      {activeStep?.title || "Fabric Selection"}
                    </h3>
                    <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                      {activeStep?.detail}
                    </p>
                  </div>
                  <div className="mt-7 pt-5 border-t border-white/15 grid grid-cols-2 gap-3.5">
                    <div className="rounded-[18px] overflow-hidden border border-white/15 aspect-[4/3] bg-fg-black">
                      <img
                        src="/media/manufacturing/stitching-detail.webp"
                        alt="Precision needle seam craftsmanship"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="rounded-[18px] overflow-hidden border border-white/15 aspect-[4/3] bg-fg-black">
                      <img
                        src="/media/products/rugby-jersey-detail.webp"
                        alt="Reinforced rugby collar placket stitch detail"
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {factorySteps.map((st, idx) => {
                    const active = idx === activeFactoryIdx;
                    return (
                      <button
                        type="button"
                        key={st.step || st.title}
                        onClick={() => setActiveFactoryIdx(idx)}
                        className={`text-left rounded-[18px] p-5 border transition-all flex flex-col justify-between ${
                          active
                            ? "bg-fg-black text-white border-fg-black shadow-lg"
                            : "bg-white text-fg-black border-fg-border hover:border-fg-black/50"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-heading text-2xl font-extrabold text-fg-orange">
                            {st.step}
                          </span>
                          <Layers className={`w-4 h-4 ${active ? "text-white/60" : "text-fg-slate/50"}`} />
                        </div>
                        <div>
                          <h3 className="font-sans text-base font-bold tracking-tight">
                            {st.title}
                          </h3>
                          <p className={`text-xs mt-1 leading-relaxed ${active ? "text-white/75" : "text-fg-slate"}`}>
                            {st.detail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </motion.section>
      )}

      {/* SECTION 10 — WHY FIELD GEAR BEATS CONVENTIONAL KIT SELLERS */}
      {comparison?.isVisible !== false && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-fg-black text-white">
          <div className="fg-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange mb-2">
                  {comparison?.subtitle || "Better Than Your Best"}
                </div>
                <blockquote className="text-lg sm:text-xl font-medium leading-relaxed text-white/90">
                  {comparison?.quoteText}
                </blockquote>
              </div>
              {comparison?.imageUrl && (
                <div className="rounded-[28px] overflow-hidden border border-white/15 aspect-[16/10] bg-fg-navy">
                  <img
                    src={resolveMediaUrl(comparison.imageUrl)}
                    alt="Field Gear on the field"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <h2 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight mb-6">
                Why Field Gear Beats Conventional Kit Sellers
              </h2>

              <div className="hidden sm:block rounded-[24px] overflow-hidden border border-white/15">
                <div className="grid grid-cols-12 text-xs font-semibold uppercase tracking-wider">
                  <div className="col-span-3 bg-white/5 p-4 text-white/70">Criteria</div>
                  <div className="col-span-4 bg-white/10 p-4 text-white/80">Typical Kit Sellers</div>
                  <div className="col-span-5 bg-fg-orange p-4 text-white">Field Gear</div>
                </div>
                <div className="divide-y divide-white/10 text-xs sm:text-sm">
                  {(comparison?.items || []).map(
                    (row: { criteria: string; typical: string; fieldgear: string }) => (
                      <div key={row.criteria} className="grid grid-cols-12 items-center">
                        <div className="col-span-3 p-4 font-bold text-white">{row.criteria}</div>
                        <div className="col-span-4 p-4 text-white/65 bg-white/[0.03]">{row.typical}</div>
                        <div className="col-span-5 p-4 font-semibold text-white bg-fg-navy/65">{row.fieldgear}</div>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="sm:hidden space-y-3">
                {(comparison?.items || []).map(
                  (row: { criteria: string; typical: string; fieldgear: string }) => (
                    <div key={row.criteria} className="rounded-[18px] border border-white/15 bg-white/[0.04] p-4 space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-orange">
                        {row.criteria}
                      </div>
                      <div className="text-sm font-bold text-white">{row.fieldgear}</div>
                      <div className="text-xs text-white/55 pt-1 border-t border-white/10">
                        Typical sellers: {row.typical}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* SECTION 11 — PLAYER STORIES & TESTIMONIALS (ZERO DEV PLACEHOLDER MESSAGES) */}
      {testSec?.isVisible !== false && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-white">
          <div className="fg-container">
            {verifiedTestimonials.length > 0 ? (
              <>
                <div className="mb-8">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                    Verified Athlete &amp; Club Feedback
                  </span>
                  <h2 className="font-sans text-3xl sm:text-4xl font-bold tracking-[-0.025em] mt-1">
                    Player Stories &amp; Testimonials
                  </h2>
                  <p className="text-sm text-fg-slate mt-1 max-w-[65ch]">{testSec?.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {verifiedTestimonials.slice(0, 3).map((t) => (
                    <div
                      key={t._id}
                      className="bg-[#F7F7F5] rounded-[24px] border border-fg-border overflow-hidden flex flex-col hover:border-fg-black/40 transition-colors"
                    >
                      {t.videoUrl && (
                        <button
                          type="button"
                          onClick={() => setActiveVideo(t)}
                          className="relative aspect-video bg-fg-navy group text-left overflow-hidden flex items-center justify-center"
                        >
                          {t.thumbnailUrl && (
                            <img
                              src={resolveMediaUrl(t.thumbnailUrl)}
                              alt={t.personName}
                              loading="lazy"
                              className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                            />
                          )}
                          <div className="relative z-10 w-14 h-14 rounded-full bg-fg-orange text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                            <Play className="w-5 h-5 fill-white ml-0.5" />
                          </div>
                        </button>
                      )}
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <p className="text-sm text-fg-black leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                        <div className="mt-4 pt-3.5 border-t border-fg-border">
                          <div className="font-bold text-sm text-fg-black">{t.personName}</div>
                          <div className="text-xs text-fg-slate mt-0.5">{t.roleOrTeam}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-fg-navy text-white rounded-[28px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
                <div className="lg:col-span-6 p-8 sm:p-12 space-y-5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                    Built With Clubs &amp; Federations
                  </span>
                  <h2 className="font-sans text-3xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.1]">
                    Player Stories &amp; Team Experiences
                  </h2>
                  <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-[48ch]">
                    From Saturday village cricket squares in England to provincial leagues and South African universities, every bespoke kit is signed off with complimentary digital mock-ups before production.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link href="/design-your-kit" className="fg-btn-primary px-6 py-3 text-xs">
                      Start Your Team Kit
                    </Link>
                    <Link href="/contact" className="inline-flex items-center px-5 py-3 rounded-[10px] border border-white/40 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white hover:text-fg-black transition-colors">
                      Share Club Enquiry
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-6 h-full min-h-[280px] relative">
                  <img
                    src="/media/sports/club-cricket.webp"
                    alt="English club cricket pitch before match play"
                    loading="lazy"
                    className="w-full h-full object-cover min-h-[300px]"
                  />
                </div>
              </div>
            )}
          </div>
        </motion.section>
      )}

      {/* SECTION 12 — LEAGUE ACTIONS & TEAM KITTING PARTNERS */}
      {leagueSec?.isVisible !== false && (
        <motion.section {...fadeProps} className="py-16 lg:py-24 bg-[#F7F7F5] border-t border-fg-border">
          <div className="fg-container space-y-14">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                    In Action Worldwide
                  </span>
                  <h2 className="font-sans text-3xl sm:text-4xl font-bold tracking-[-0.025em] mt-1">
                    League Actions &amp; Match Moments
                  </h2>
                  <p className="text-sm text-fg-slate mt-1 max-w-[65ch]">{leagueSec?.subtitle}</p>
                </div>
                <Link href="/partners" className="fg-btn-secondary px-5 py-2.5 text-xs shrink-0">
                  All Partners
                </Link>
              </div>

              {leagueActionImages.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
                  {leagueActionImages.slice(0, 6).map((img, idx) => {
                    const isLead = idx === 0;
                    return (
                      <button
                        type="button"
                        key={img._id}
                        onClick={() => setLightboxIdx(idx)}
                        className={`group relative overflow-hidden border border-fg-border bg-fg-black text-left ${
                          isLead
                            ? "lg:col-span-6 lg:row-span-2 aspect-[16/11] lg:aspect-auto lg:min-h-[430px] rounded-[28px]"
                            : "lg:col-span-3 aspect-[16/10] rounded-[18px]"
                        }`}
                      >
                        <img
                          src={resolveMediaUrl(img.imageUrl)}
                          alt={img.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                        <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Expand className="w-3.5 h-3.5" />
                        </span>
                        <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white">
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-orange">
                            {img.sport || "League Action"}
                          </div>
                          <div className={`font-sans font-bold tracking-tight ${isLead ? "text-2xl" : "text-base"} leading-snug mt-0.5`}>
                            {img.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                    Clubs, Tournaments &amp; Associations
                  </span>
                  <h3 className="font-sans text-2xl font-bold tracking-tight mt-0.5">
                    Team Kitting Partners
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => scrollTrack(partnerTrackRef, "left")}
                    className="p-2.5 rounded-full bg-white border border-fg-border hover:border-fg-black transition-colors"
                    aria-label="Scroll left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => scrollTrack(partnerTrackRef, "right")}
                    className="p-2.5 rounded-full bg-white border border-fg-border hover:border-fg-black transition-colors"
                    aria-label="Scroll right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <Link href="/collaborations" className="fg-btn-secondary px-4 py-2 text-xs ml-1">
                    View All
                  </Link>
                </div>
              </div>

              <div ref={partnerTrackRef} className="flex gap-4 overflow-x-auto fg-no-scrollbar pb-2 snap-x">
                {teamKittingPartners.map((tp) => {
                  const hasRealLogo = tp.logoUrl && !String(tp.logoUrl).startsWith("data:image/svg+xml");
                  return (
                    <div
                      key={tp._id}
                      className="w-56 shrink-0 snap-start bg-fg-black text-white rounded-[24px] p-5 flex flex-col justify-between min-h-[150px] border border-white/10 hover:border-fg-orange transition-colors"
                    >
                      {hasRealLogo ? (
                        <div className="flex-1 flex items-center justify-center bg-white rounded-[14px] p-3 mb-3">
                          <img
                            src={resolveMediaUrl(tp.logoUrl)}
                            alt={tp.name}
                            loading="lazy"
                            className="max-h-16 w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-7 h-1 rounded-full bg-fg-orange mb-3" />
                      )}
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-fg-orange">
                          {tp.sport || "Kitting Partner"}
                        </div>
                        <div className="font-sans text-base font-bold text-white mt-1 leading-snug">
                          {tp.name}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {/* SECTION 13 — FINAL CAMPAIGN CTA */}
      {finalCta?.isVisible !== false && (
        <section className="relative bg-fg-black text-white overflow-hidden">
          <img
            src={resolveMediaUrl(finalCta?.imageUrl || "/media/hero/hero-cricket-wide.webp")}
            alt="Ready to build your Field Gear teamwear"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/92 via-[#0B1F3A]/75 to-[#0B0B0C]/85" />
          <div className="fg-container relative z-10 py-20 lg:py-28 text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex px-3.5 py-1 rounded-full bg-fg-orange/15 border border-fg-orange/50 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
              Free Mock-Ups • No Minimum Quantity*
            </div>
            <h2 className="font-heading text-4xl sm:text-5xl lg:text-[62px] font-extrabold uppercase leading-[0.95] tracking-[0.015em]">
              {finalCta?.title || "READY TO BUILD YOUR TEAM IDENTITY?"}
            </h2>
            <p className="text-sm sm:text-base text-white/80 max-w-[54ch] mx-auto leading-relaxed">
              {finalCta?.subtitle ||
                "Configure your teamwear colours, upload club crests, add squad member names and numbers, and request a custom quotation."}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link href={finalCta?.ctaPrimaryHref || "/design-your-kit"} className="fg-btn-primary px-8 py-4 text-sm">
                <span>{finalCta?.ctaPrimaryLabel || "START DESIGNING YOUR KIT"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={finalCta?.ctaSecondaryHref || "/products"}
                className="inline-flex items-center justify-center px-7 py-4 rounded-[10px] border border-white/75 text-white font-bold uppercase tracking-[0.06em] text-sm hover:bg-white hover:text-fg-black transition-colors"
              >
                {finalCta?.ctaSecondaryLabel || "EXPLORE SPORTSWEAR"}
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* VIDEO TESTIMONIAL MODAL (VERIFIED CLIENT VIDEOS) */}
      {activeVideo && activeVideo.videoUrl && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[24px] max-w-2xl w-full overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-fg-border flex items-center justify-between">
              <div>
                <div className="font-sans text-base font-bold text-fg-black">{activeVideo.personName}</div>
                <div className="text-xs text-fg-slate">{activeVideo.roleOrTeam}</div>
              </div>
              <button onClick={() => setActiveVideo(null)} className="p-1.5 rounded-full text-fg-slate hover:bg-fg-grey hover:text-fg-black">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 bg-fg-black text-white">
              {activeVideo.videoUrl.includes("youtube") || activeVideo.videoUrl.includes("vimeo") ? (
                <iframe src={activeVideo.videoUrl} className="w-full aspect-video rounded-[12px]" allowFullScreen title={activeVideo.personName} />
              ) : (
                <video src={activeVideo.videoUrl} controls autoPlay className="w-full aspect-video rounded-[12px]" />
              )}
            </div>
          </div>
        </div>
      )}

      {/* GALLERY LIGHTBOX MODAL */}
      {lightboxIdx !== null && leagueActionImages[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="max-w-5xl w-full relative space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-white">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-fg-orange">
                  {leagueActionImages[lightboxIdx].sport || "League Action"}
                </span>
                <h3 className="font-sans text-xl font-bold">
                  {leagueActionImages[lightboxIdx].title}
                </h3>
              </div>
              <button
                onClick={() => setLightboxIdx(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-fg-orange text-white transition-colors"
                aria-label="Close gallery"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative rounded-[24px] overflow-hidden bg-fg-black border border-white/15 aspect-[16/10]">
              <img
                src={resolveMediaUrl(leagueActionImages[lightboxIdx].imageUrl)}
                alt={leagueActionImages[lightboxIdx].title}
                className="w-full h-full object-contain"
              />
              <button
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + leagueActionImages.length) % leagueActionImages.length
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-fg-orange text-white"
                aria-label="Previous gallery photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % leagueActionImages.length)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-fg-orange text-white"
                aria-label="Next gallery photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {leagueActionImages[lightboxIdx].caption && (
              <p className="text-xs sm:text-sm text-white/75 text-center">
                {leagueActionImages[lightboxIdx].caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

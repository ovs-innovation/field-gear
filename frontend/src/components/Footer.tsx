"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FieldGearLogo } from "@/components/BrandMark";
import { apiFetch } from "@/services/api";

interface LinkItem {
  _id: string;
  label: string;
  href: string;
}

interface FooterProps {
  exploreLinks: LinkItem[];
  sportsLinks: LinkItem[];
  supportLinks: LinkItem[];
  settings: {
    footerDescription?: string;
    websiteUrl?: string;
    contact?: {
      phone?: string;
      email?: string;
      officeAddress?: string;
      factoryAddress?: string;
    };
    socialLinks?: Record<string, string>;
  } | null;
}

function publicValue(val: string | undefined, fallback: string): string {
  if (!val || val.includes("[Client")) return fallback;
  return val;
}

export function Footer({
  exploreLinks,
  sportsLinks,
  supportLinks,
  settings,
}: FooterProps) {
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg("");
    try {
      const res = await apiFetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      const json = await res.json();
      if (res.ok) {
        setStatusMsg(json.message || "Subscribed.");
        setEmail("");
      } else {
        setStatusMsg(json.error || "Could not subscribe.");
      }
    } catch {
      setStatusMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const socials = [
    { name: "Instagram", key: "instagram", bg: "bg-[#E4405F] text-white" },
    { name: "Facebook", key: "facebook", bg: "bg-[#1877F2] text-white" },
    { name: "YouTube", key: "youtube", bg: "bg-[#FF0000] text-white" },
    { name: "LinkedIn", key: "linkedin", bg: "bg-[#0A66C2] text-white" },
    { name: "X", key: "x", bg: "bg-white text-fg-black" },
    { name: "WhatsApp", key: "whatsapp", bg: "bg-[#25D366] text-white" },
    { name: "Pinterest", key: "pinterest", bg: "bg-[#BD081C] text-white" },
  ];

  return (
    <footer className="bg-fg-black text-white pt-14 pb-24 border-t border-white/10">
      <div className="fg-container space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <FieldGearLogo variant="light" showTagline />
            <p className="text-sm text-white/75 max-w-[34ch] leading-relaxed">
              {settings?.footerDescription ||
                "Custom team kits for every sport. Designed, made and delivered by Fieldgear."}
            </p>
            <div className="text-xs font-bold tracking-widest uppercase text-white">
              {settings?.websiteUrl || "WWW.FIELDGEARSPORTS.COM"}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-fg-orange mb-3">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              {exploreLinks.map((l) => (
                <li key={l._id}>
                  <Link href={l.href} className="hover:text-fg-orange transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-fg-orange mb-3">
              Sports
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              {sportsLinks.map((l) => (
                <li key={l._id}>
                  <Link href={l.href} className="hover:text-fg-orange transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-fg-orange mb-3">
              Support
            </h3>
            <ul className="space-y-2 text-sm text-white/80">
              {supportLinks.map((l) => (
                <li key={l._id}>
                  <Link href={l.href} className="hover:text-fg-orange transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-fg-orange mb-3">
              Contact
            </h3>
            <div className="space-y-3 text-sm text-white/80">
              <div>
                <div className="text-xs font-bold text-white/50 uppercase">Call</div>
                <div className="break-words">
                  {publicValue(settings?.contact?.phone, "Available via Enquiry Desk")}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-white/50 uppercase">Email</div>
                <div className="break-all">
                  {publicValue(settings?.contact?.email, "Submit via Contact Desk")}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-white/50 uppercase">Regions</div>
                <div className="text-xs leading-relaxed">
                  {publicValue(settings?.contact?.officeAddress, "Serving England, South Africa & Global Markets")}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-fg-orange mb-3">
            Follow Fieldgear
          </div>
          <div className="flex flex-wrap gap-2.5">
            {socials.map((s) => {
              const href = settings?.socialLinks?.[s.key];
              return href ? (
                <a
                  key={s.key}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className={`px-4 py-2 rounded-full text-xs font-bold ${s.bg} hover:opacity-90 transition-opacity`}
                >
                  {s.name}
                </a>
              ) : (
                <Link
                  key={s.key}
                  href="/contact"
                  className={`px-4 py-2 rounded-full text-xs font-bold ${s.bg} opacity-90 hover:opacity-100`}
                >
                  {s.name}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="pt-4">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-fg-orange mb-2.5">
            Get Kit Offers and New Designs
          </div>
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="flex-1 bg-white/10 border border-white/15 rounded-[10px] px-4 py-3 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-fg-orange"
            />
            <button type="submit" disabled={submitting} className="fg-btn-primary px-6 py-3 text-xs shrink-0">
              {submitting ? "Subscribing..." : "SUBSCRIBE"}
            </button>
          </form>
          {statusMsg && <p className="text-xs text-emerald-400 mt-2">{statusMsg}</p>}
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-white/60 text-center lg:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-5">
            <span>© {new Date().getFullYear()} Fieldgear. All rights reserved.</span>
            <span className="hidden sm:inline text-white/25">|</span>
            <div className="flex items-center gap-3.5">
              <Link href="/support/privacy-policy" className="hover:text-white transition-colors">Privacy</Link>
              <span>·</span>
              <Link href="/support/terms-conditions" className="hover:text-white transition-colors">Terms</Link>
              <span>·</span>
              <Link href="/sitemap-view" className="hover:text-white transition-colors">Sitemap</Link>
            </div>
          </div>
          <div className="text-white/65">
            Website Developed by <span className="font-semibold text-white">Vastora Tech</span>
            <span className="mx-2 text-white/35">•</span>
            <span>Custom Sportswear &amp; Teamwear</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

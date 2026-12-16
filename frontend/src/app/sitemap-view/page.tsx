import React from "react";
import Link from "next/link";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sitemap",
  description: "Complete page directory for Field Gear.",
};

export default async function SitemapViewPage() {
  const catRes = await safeServerApiGet<{
    items: { _id: string; name: string; slug: string }[];
  }>("/api/public/categories/we-deliver", { items: [] });

  const corePages = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Design Your Kit (2D Studio)", href: "/design-your-kit" },
    { label: "Team Kit & Sizing Builder", href: "/team-builder" },
    { label: "Sportswear Catalogue", href: "/products" },
    { label: "Collaborations", href: "/collaborations" },
    { label: "Partners", href: "/partners" },
    { label: "Education", href: "/education" },
    { label: "CSR", href: "/csr" },
    { label: "Contact Us", href: "/contact" },
    { label: "Send Enquiry", href: "/enquiry" },
    { label: "Customer Account Portal", href: "/account" },
  ];

  return (
    <StorefrontLayout>
      <section className="bg-fg-black text-white py-12">
        <div className="fg-container">
          <h1 className="font-heading text-3xl font-black uppercase">Website Site Map</h1>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="fg-container grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <h2 className="font-heading text-lg font-black uppercase mb-4 text-fg-orange">Core Pages</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {corePages.map((p) => (
                <Link key={p.href} href={p.href} className="p-3 rounded bg-fg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-fg-orange transition-colors">
                  {p.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-heading text-lg font-black uppercase mb-4 text-fg-orange">We Deliver — Category Pages</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {catRes.items.map((c) => (
                <Link key={c._id} href={`/categories/${c.slug}`} className="p-3 rounded bg-fg-grey border border-fg-border text-fg-black text-xs font-bold uppercase hover:border-fg-orange transition-colors">
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}

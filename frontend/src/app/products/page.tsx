import React from "react";
import type { PublicProductDTO } from "@field-gear/shared";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { CatalogueClient } from "@/components/CatalogueClient";
import { safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Custom Sportswear Catalogue",
  description:
    "Explore custom jerseys, training wear, corporate uniforms and sports equipment engineered by Field Gear.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ sport?: string; type?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const [prodRes, sportsRes] = await Promise.all([
    safeServerApiGet<{ items: PublicProductDTO[] }>("/api/products", { items: [] }),
    safeServerApiGet<{ items: { _id: string; name: string; slug: string }[] }>(
      "/api/public/sports",
      { items: [] }
    ),
  ]);

  const products = prodRes.items;
  const productTypes = Array.from(
    new Set(products.map((p) => p.productType).filter(Boolean))
  );

  return (
    <StorefrontLayout>
      <section className="relative bg-fg-black text-white py-14 lg:py-16 border-b border-white/10 overflow-hidden">
        <img
          src="/media/hero/hero-rugby-wide.webp"
          alt="Field Gear Sportswear Catalogue"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C]/95 via-[#0B0B0C]/80 to-transparent" />
        <div className="fg-container relative z-10">
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-fg-orange mb-2">
            No Direct Checkout • Bespoke Teamwear Quotations
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl font-black uppercase tracking-wide">
            Sports &amp; Teamwear Catalogue
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-[65ch] mt-2 leading-relaxed">
            Browse published customisable sportswear across cricket, football, rugby, basketball, athletics and corporate uniforms. Customise your kit or send an enquiry directly.
          </p>
        </div>
      </section>

      <CatalogueClient
        initialProducts={products}
        sports={sportsRes.items}
        productTypes={productTypes}
        initialSport={sp.sport || ""}
        initialType={sp.type || ""}
        initialQuery={sp.q || ""}
      />
    </StorefrontLayout>
  );
}

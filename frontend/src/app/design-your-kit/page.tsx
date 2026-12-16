import React from "react";
import type { PublicProductDTO } from "@field-gear/shared";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { KitDesignerClient } from "@/components/KitDesignerClient";
import { safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Design Your Kit — Interactive 2D Custom Sportswear Studio",
  description:
    "Customise jerseys, shorts and teamwear in real time. Change body, sleeve and collar colours, add patterns, upload club/sponsor logos, add player names & numbers.",
};

export default async function DesignYourKitPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const sp = await searchParams;
  const data = await safeServerApiGet<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    templates: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    elements: any[];
    customisableProducts: PublicProductDTO[];
  }>("/api/public/designer", {
    templates: [],
    elements: [],
    customisableProducts: [],
  });

  return (
    <StorefrontLayout>
      <div className="bg-fg-navy text-white border-b border-white/10 px-4 py-3.5">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold uppercase tracking-[0.16em] text-fg-orange">
              Field Gear Studio
            </span>
            <span className="text-white/75 hidden sm:inline">
              Select a garment, customise panels, upload club logos &amp; add player names/numbers.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-white/80">
            <span className="text-white">01 Pick Template</span>
            <span className="text-white/30">→</span>
            <span className="text-white">02 Customise &amp; Save</span>
            <span className="text-white/30">→</span>
            <span className="text-fg-orange">03 Squad Sizes &amp; Quote</span>
          </div>
        </div>
      </div>
      <KitDesignerClient
        templates={data.templates}
        elements={data.elements}
        customisableProducts={data.customisableProducts}
        initialProductSlug={sp.product}
      />
    </StorefrontLayout>
  );
}

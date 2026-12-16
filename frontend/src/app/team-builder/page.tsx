import React from "react";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { TeamBuilderClient } from "@/components/TeamBuilderClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Team Kit & Sizing Builder",
  description:
    "Enter squad member names, jersey numbers, sizes and quantities and attach directly to your Field Gear enquiry.",
};

export default async function TeamBuilderPage({
  searchParams,
}: {
  searchParams: Promise<{ designId?: string; product?: string }>;
}) {
  const sp = await searchParams;
  return (
    <StorefrontLayout>
      <section className="bg-fg-black text-white py-10 border-b border-white/10">
        <div className="fg-container">
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-fg-orange mb-1">
            Squad &amp; Corporate Sizing Matrix
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-black uppercase">
            Team Kit Builder
          </h1>
          <p className="text-sm text-white/80 max-w-[65ch] mt-1.5">
            Enter player or employee names, jersey numbers, individual sizes and quantities for instant calculation.
          </p>
        </div>
      </section>

      <TeamBuilderClient initialDesignId={sp.designId} initialProductSlug={sp.product} />
    </StorefrontLayout>
  );
}

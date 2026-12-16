import React from "react";
import type { PublicProductDTO } from "@field-gear/shared";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { EnquiryFormClient } from "@/components/EnquiryFormClient";
import { safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Submit Custom Kit Enquiry",
  description:
    "Request a tailored quotation for custom teamwear, corporate uniforms, school kits and sports equipment.",
};

export default async function EnquiryPage({
  searchParams,
}: {
  searchParams: Promise<{
    product?: string;
    designId?: string;
    category?: string;
    source?: string;
  }>;
}) {
  const sp = await searchParams;
  const [sportsRes, prodRes] = await Promise.all([
    safeServerApiGet<{ items: { name: string }[] }>("/api/public/sports", { items: [] }),
    safeServerApiGet<{ items: PublicProductDTO[] }>("/api/products", { items: [] }),
  ]);

  const sports = sportsRes.items.map((s) => s.name);
  const products = prodRes.items
    .filter((p) => p.enquiryEnabled)
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      sportName: p.sport?.name || "Cricket",
    }));

  return (
    <StorefrontLayout>
      <section className="bg-fg-black text-white py-10 border-b border-white/10">
        <div className="fg-container">
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-fg-orange mb-1">
            No Direct Online Payment • Free Mock-Up &amp; Quotation
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-black uppercase">
            Send Custom Kit Enquiry
          </h1>
          <p className="text-sm text-white/80 max-w-[65ch] mt-1.5">
            Share your team requirements, saved kit design and member sizing breakdown. Guest enquiries are welcome without registration.
          </p>
        </div>
      </section>

      <EnquiryFormClient
        sports={sports}
        products={products}
        initialProductSlug={sp.product}
        initialDesignId={sp.designId}
        initialCategory={sp.category}
        initialSource={sp.source}
      />
    </StorefrontLayout>
  );
}

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Palette, Send } from "lucide-react";
import type { PublicProductDTO } from "@field-gear/shared";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { ProductCard } from "@/components/ProductCard";
import { getServerApiBase, resolveMediaUrl } from "@/services/api";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let payload: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    category: any;
    products: PublicProductDTO[];
  } | null = null;

  try {
    const res = await fetch(
      `${getServerApiBase()}/api/public/categories/${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    );
    if (res.status === 404) notFound();
    if (res.ok) payload = await res.json();
  } catch {
    notFound();
  }

  if (!payload?.category) notFound();
  const { category, products } = payload;

  return (
    <StorefrontLayout>
      <section className="bg-fg-navy text-white py-14 lg:py-20">
        <div className="fg-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-bold uppercase tracking-[0.16em] text-fg-orange">
              We Deliver • Dedicated Solution
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-wide">
              {category.name}
            </h1>
            <p className="text-base text-white/85 max-w-[65ch] leading-relaxed">
              {category.description || category.shortTagline}
            </p>
            {category.highlights?.length > 0 && (
              <ul className="space-y-2 pt-2">
                {category.highlights.map((h: string) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-white/90">
                    <CheckCircle2 className="w-4 h-4 text-fg-orange shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="pt-4 flex flex-wrap gap-3">
              <Link href="/design-your-kit" className="fg-btn-primary px-6 py-3 text-xs">
                <Palette className="w-4 h-4" />
                Design Your Kit
              </Link>
              <Link
                href={`/enquiry?category=${encodeURIComponent(category.name)}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-white text-white font-bold uppercase text-xs hover:bg-white hover:text-fg-black transition-colors"
              >
                <Send className="w-4 h-4" />
                Request {category.name} Quote
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            {(category.bannerImageUrl || category.imageUrl) && (
              <div className="rounded-[24px] overflow-hidden border border-white/15 aspect-[16/11] bg-fg-black shadow-2xl">
                <img
                  src={resolveMediaUrl(category.bannerImageUrl || category.imageUrl)}
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white">
        <div className="fg-container">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading text-2xl font-black uppercase">Related Products</h2>
            <Link href="/products" className="text-xs font-bold uppercase text-fg-orange hover:underline">
              Browse Full Catalogue →
            </Link>
          </div>
          {products.length === 0 ? (
            <div className="bg-fg-grey/70 rounded-[20px] border border-fg-border p-12 text-center space-y-3">
              <p className="font-heading text-2xl font-black uppercase">Custom Bespoke Manufacturing Available</p>
              <p className="text-sm text-fg-slate max-w-xl mx-auto">
                Our {category.name} solutions are produced to order around your team, school or corporate specification.
              </p>
              <Link href={`/enquiry?category=${encodeURIComponent(category.name)}`} className="fg-btn-primary px-6 py-3.5 text-xs inline-flex">
                Submit a Custom Enquiry
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </StorefrontLayout>
  );
}

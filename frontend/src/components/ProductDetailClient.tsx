"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Palette, Ruler, Send, ShieldCheck, Sparkles, Users } from "lucide-react";
import {
  formatCurrency,
  type PublicProductDTO,
  type PublicVariantDTO,
} from "@field-gear/shared";
import { ProductCard } from "@/components/ProductCard";
import { resolveMediaUrl } from "@/services/api";

export function ProductDetailClient({
  product,
  variants,
  relatedProducts = [],
}: {
  product: PublicProductDTO;
  variants: PublicVariantDTO[];
  relatedProducts?: PublicProductDTO[];
}) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.availableColors?.[0]?.name || "");
  const [selectedSize, setSelectedSize] = useState(product.availableSizes?.[0] || "");

  const galleryImages = [
    ...(product.images || []),
    ...(product.mockupImages || []).map((m) => ({ url: m.url, altText: m.label, viewType: "mockup" })),
  ];

  const activeImage = galleryImages[selectedImageIdx] || galleryImages[0];
  const matchingVariant = variants.find(
    (v) => (!selectedSize || v.size === selectedSize) && (!selectedColor || v.colorName === selectedColor)
  );
  const displayPrice =
    product.showPrice && typeof product.price === "number"
      ? matchingVariant?.priceOverride ?? product.price
      : null;

  const features = [
    "100% customisable club crests, sponsors, names & numbers",
    "Colour-fast sublimation engineered to resist cracking or peeling",
    "Available from youth junior sizes through adult 4XL",
    "Complimentary digital artwork mock-up prior to kit sign-off",
  ];

  return (
    <div className="fg-container py-10 lg:py-16 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square bg-gradient-to-b from-[#F4F4F1] to-[#E8E8E4] rounded-[28px] border border-fg-border overflow-hidden flex items-center justify-center">
            {activeImage?.url ? (
              <img
                src={resolveMediaUrl(activeImage.url)}
                alt={activeImage.altText || product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-sm font-bold uppercase text-fg-slate">{product.name}</span>
            )}
            {activeImage?.viewType && (
              <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-fg-black/85 backdrop-blur text-white text-[10px] font-semibold uppercase tracking-[0.14em]">
                {activeImage.viewType === "mockup" ? "On-Field Fit" : `${activeImage.viewType} View`}
              </span>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImageIdx(i)}
                  className={`relative aspect-square rounded-[14px] border overflow-hidden bg-fg-grey transition-all ${
                    selectedImageIdx === i
                      ? "border-fg-orange ring-2 ring-fg-orange/30 scale-[0.98]"
                      : "border-fg-border hover:border-fg-black/50"
                  }`}
                >
                  <img
                    src={resolveMediaUrl(img.url)}
                    alt={img.altText || `View ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1.5 inset-x-1.5 bg-fg-black/80 text-white text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded truncate text-center">
                    {img.viewType === "mockup" ? "Fit" : img.viewType || `View ${i + 1}`}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fg-orange/10 text-fg-orange text-[11px] font-semibold uppercase tracking-[0.14em] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{product.sport?.name || "Multi-Sport"} • {product.productType}</span>
            </div>
            <h1 className="font-sans text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-fg-black leading-[1.04]">
              {product.name}
            </h1>
          </div>

          <div className="p-5 rounded-[20px] bg-fg-grey/70 border border-fg-border flex flex-wrap items-center justify-between gap-4">
            {displayPrice !== null ? (
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-slate">
                  Indicative Unit Price
                </div>
                <div className="font-heading text-3xl sm:text-4xl font-black text-fg-black">
                  {formatCurrency(displayPrice, product.currency)}
                </div>
              </div>
            ) : (
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-slate">
                  Custom Quotation Pricing
                </div>
                <div className="font-sans text-2xl font-bold text-fg-navy">
                  Price on Request
                </div>
              </div>
            )}
            <div className="text-xs font-semibold text-fg-slate text-left sm:text-right space-y-0.5">
              <div className="text-fg-black font-bold">{product.minimumOrderText || "No minimum quantity*"}</div>
              <div>{product.leadTimeText || "Bespoke quotation within 24 hrs*"}</div>
            </div>
          </div>

          <p className="text-sm sm:text-base text-fg-black/90 leading-relaxed max-w-[65ch]">
            {product.description}
          </p>

          {product.fabricInfo && (
            <div className="p-4 rounded-[16px] bg-white border border-fg-border flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-[10px] bg-fg-orange/10 text-fg-orange flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-fg-black">
                  Technical Fabric Specification
                </div>
                <div className="text-sm text-fg-slate mt-0.5 leading-relaxed">
                  {product.fabricInfo}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {features.map((feat) => (
              <div key={feat} className="flex items-start gap-2 text-xs text-fg-black/85 bg-[#F7F7F5] rounded-[12px] p-3 border border-fg-border/70">
                <CheckCircle2 className="w-4 h-4 text-fg-orange shrink-0 mt-0.5" />
                <span>{feat}</span>
              </div>
            ))}
          </div>

          {product.availableColors?.length > 0 && (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider mb-2.5">
                Available Colourways: <span className="text-fg-slate">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.availableColors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-[10px] border text-xs font-semibold transition-colors ${
                      selectedColor === c.name
                        ? "border-fg-black bg-fg-grey shadow-sm"
                        : "border-fg-border bg-white hover:border-fg-black/40"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.availableSizes?.length > 0 && (
            <div>
              <div className="text-xs font-bold uppercase tracking-wider mb-2.5">
                Available Sizes
              </div>
              <div className="flex flex-wrap gap-2">
                {product.availableSizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setSelectedSize(sz)}
                    className={`px-3.5 py-2 rounded-[10px] border text-xs font-bold transition-colors ${
                      selectedSize === sz
                        ? "bg-fg-black text-white border-fg-black"
                        : "bg-white text-fg-black border-fg-border hover:border-fg-black"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            {product.customisationEnabled && (
              <Link
                href={`/design-your-kit?product=${encodeURIComponent(product.slug)}`}
                className="flex-1 fg-btn-primary py-4 px-6 text-sm"
              >
                <Palette className="w-4 h-4" />
                Design Your Kit
              </Link>
            )}
            {product.enquiryEnabled && (
              <Link
                href={`/enquiry?product=${encodeURIComponent(product.slug)}`}
                className="flex-1 fg-btn-secondary py-4 px-6 text-sm"
              >
                <Send className="w-4 h-4" />
                Send Enquiry
              </Link>
            )}
          </div>

          {product.enquiryEnabled && (
            <Link
              href={`/team-builder?product=${encodeURIComponent(product.slug)}`}
              className="flex items-center justify-center gap-2 p-3.5 rounded-[12px] bg-fg-navy text-white text-xs font-bold uppercase tracking-wider hover:bg-fg-black transition-colors"
            >
              <Users className="w-4 h-4 text-fg-orange" />
              <span>Ordering for a Squad? Add Player Names &amp; Sizes →</span>
            </Link>
          )}
        </div>
      </div>

      {product.sizeGuide && product.sizeGuide.length > 0 && (
        <div className="border border-fg-border rounded-[20px] overflow-hidden bg-white">
          <div className="bg-fg-grey px-5 py-3.5 border-b border-fg-border flex items-center gap-2">
            <Ruler className="w-4 h-4 text-fg-orange" />
            <h2 className="font-sans text-base font-bold">Garment Size Guide</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-white border-b border-fg-border text-xs uppercase text-fg-slate">
                <tr>
                  <th className="px-5 py-3">Size</th>
                  <th className="px-5 py-3">Chest</th>
                  <th className="px-5 py-3">Waist</th>
                  <th className="px-5 py-3">Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fg-border">
                {product.sizeGuide.map((row) => (
                  <tr key={row.size}>
                    <td className="px-5 py-2.5 font-bold">{row.size}</td>
                    <td className="px-5 py-2.5">{row.chest || "—"}</td>
                    <td className="px-5 py-2.5">{row.waist || "—"}</td>
                    <td className="px-5 py-2.5">{row.length || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {relatedProducts.length > 0 && (
        <section className="pt-8 border-t border-fg-border space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-orange">
                Complete Your Squad Kit
              </span>
              <h2 className="font-sans text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                Related Sportswear
              </h2>
            </div>
            <Link href="/products" className="text-xs font-bold uppercase text-fg-orange hover:underline">
              Browse Catalogue →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

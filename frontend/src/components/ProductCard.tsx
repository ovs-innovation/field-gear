import React from "react";
import Link from "next/link";
import { ArrowUpRight, Palette, Send } from "lucide-react";
import { formatCurrency, type PublicProductDTO } from "@field-gear/shared";
import { resolveMediaUrl } from "@/services/api";

export function ProductCard({ product }: { product: PublicProductDTO }) {
  const primaryImage =
    product.images?.find((i) => i.isPrimary)?.url || product.images?.[0]?.url;
  const secondaryImage = product.images?.find((i) => i.url !== primaryImage)?.url;

  return (
    <article className="group bg-white border border-fg-border rounded-[18px] overflow-hidden flex flex-col hover:border-fg-black/40 hover:shadow-[0_18px_40px_-18px_rgba(11,11,12,0.18)] transition-all duration-300">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/4.3] bg-gradient-to-b from-[#F4F4F1] to-[#E9E9E5] overflow-hidden flex items-center justify-center"
      >
        {primaryImage ? (
          <>
            <img
              src={resolveMediaUrl(primaryImage)}
              alt={product.name}
              loading="lazy"
              className={`w-full h-full object-cover transition-all duration-500 ${
                secondaryImage
                  ? "group-hover:opacity-0 group-hover:scale-105"
                  : "group-hover:scale-105"
              }`}
            />
            {secondaryImage && (
              <img
                src={resolveMediaUrl(secondaryImage)}
                alt={`${product.name} alternate view`}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500"
              />
            )}
          </>
        ) : (
          <div className="text-xs font-bold uppercase text-fg-slate px-4 text-center">
            {product.name}
          </div>
        )}

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          {product.isFeatured ? (
            <span className="bg-fg-black/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full">
              Pro Kit
            </span>
          ) : (
            <span />
          )}
          <span className="w-7 h-7 rounded-full bg-white/90 text-fg-black flex items-center justify-center opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-300 shadow-sm">
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>

      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-fg-orange mb-1">
            <span className="truncate">{product.sport?.name || "Multi-Sport"}</span>
            <span className="text-fg-slate font-medium hidden sm:inline">{product.productType}</span>
          </div>
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-sans text-sm sm:text-[17px] font-bold tracking-[-0.015em] text-fg-black group-hover:text-fg-orange transition-colors leading-snug line-clamp-2">
              {product.name}
            </h3>
          </Link>
          {product.shortDescription && (
            <p className="hidden sm:line-clamp-2 text-xs text-fg-slate mt-1.5 leading-relaxed">
              {product.shortDescription}
            </p>
          )}
        </div>

        <div className="pt-2.5 sm:pt-3 border-t border-fg-border/80 space-y-2.5 sm:space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {product.showPrice && typeof product.price === "number" ? (
              <span className="font-heading text-lg sm:text-xl font-black text-fg-black tracking-tight">
                {formatCurrency(product.price, product.currency)}
              </span>
            ) : (
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-fg-navy bg-fg-grey px-2.5 py-1 rounded-full">
                Price on Request
              </span>
            )}

            {product.availableColors?.length > 0 && (
              <div className="flex items-center gap-1">
                {product.availableColors.slice(0, 4).map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-black/15 shadow-inner"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-1.5 sm:gap-2">
            {product.customisationEnabled && (
              <Link
                href={`/design-your-kit?product=${encodeURIComponent(product.slug)}`}
                className="flex-1 fg-btn-primary py-2 sm:py-2.5 px-2.5 text-[10px] sm:text-[11px]"
              >
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span>Design Kit</span>
              </Link>
            )}
            {product.enquiryEnabled && (
              <Link
                href={`/enquiry?product=${encodeURIComponent(product.slug)}`}
                className="flex-1 fg-btn-secondary py-2 sm:py-2.5 px-2.5 text-[10px] sm:text-[11px]"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>Send Enquiry</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

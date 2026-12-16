"use client";

import React, { useMemo, useState } from "react";
import { Filter, Search, X } from "lucide-react";
import type { PublicProductDTO } from "@field-gear/shared";
import { ProductCard } from "./ProductCard";

interface CatalogueClientProps {
  initialProducts: PublicProductDTO[];
  sports: { _id: string; name: string; slug: string }[];
  productTypes: string[];
  initialSport?: string;
  initialType?: string;
  initialQuery?: string;
}

export function CatalogueClient({
  initialProducts,
  sports,
  productTypes,
  initialSport = "",
  initialType = "",
  initialQuery = "",
}: CatalogueClientProps) {
  const [search, setSearch] = useState(initialQuery);
  const [sportFilter, setSportFilter] = useState(initialSport);
  const [typeFilter, setTypeFilter] = useState(initialType);
  const [sizeFilter, setSizeFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [sort, setSort] = useState("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => p.availableSizes?.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [initialProducts]);

  const allColors = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => p.availableColors?.forEach((c) => set.add(c.name)));
    return Array.from(set);
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.shortDescription || ""} ${p.description} ${p.productType} ${p.sport?.name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (sportFilter && p.sport?.slug !== sportFilter) return false;
      if (typeFilter && p.productType.toLowerCase() !== typeFilter.toLowerCase()) return false;
      if (sizeFilter && !p.availableSizes?.includes(sizeFilter)) return false;
      if (colorFilter && !p.availableColors?.some((c) => c.name.toLowerCase() === colorFilter.toLowerCase())) return false;
      return true;
    });
    if (sort === "name_asc") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [initialProducts, search, sportFilter, typeFilter, sizeFilter, colorFilter, sort]);

  function clearFilters() {
    setSearch("");
    setSportFilter("");
    setTypeFilter("");
    setSizeFilter("");
    setColorFilter("");
    setSort("featured");
  }

  return (
    <div className="fg-container py-10 lg:py-16">
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between mb-8 pb-6 border-b border-fg-border">
        <div className="flex items-center bg-fg-grey rounded-[12px] px-4 py-3 flex-1 max-w-lg border border-fg-border focus-within:border-fg-black transition-colors">
          <Search className="w-4 h-4 text-fg-slate shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jerseys, rugby kits, athletics, equipment..."
            className="bg-transparent text-sm px-2.5 w-full focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="lg:hidden fg-btn-secondary px-4 py-2.5 text-xs"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-3 border border-fg-border rounded-[12px] text-xs font-bold uppercase tracking-wider bg-white"
          >
            <option value="featured">Sort: Featured</option>
            <option value="name_asc">Sort: Name (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className={`lg:col-span-3 space-y-6 ${mobileFiltersOpen ? "block" : "hidden lg:block"}`}>
          <div className="bg-fg-grey/70 rounded-[18px] p-5 border border-fg-border space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-black uppercase tracking-wide">Filter Catalogue</h2>
              <button
                onClick={clearFilters}
                className="text-xs font-bold text-fg-orange hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Reset
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-fg-slate mb-1.5">Sport</label>
              <select
                value={sportFilter}
                onChange={(e) => setSportFilter(e.target.value)}
                className="w-full px-3 py-2.5 border border-fg-border rounded-[10px] bg-white text-sm"
              >
                <option value="">All Sports</option>
                {sports.map((s) => (
                  <option key={s._id} value={s.slug}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-fg-slate mb-1.5">Product Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-full px-3 py-2.5 border border-fg-border rounded-[10px] bg-white text-sm"
              >
                <option value="">All Product Types</option>
                {productTypes.map((pt) => (
                  <option key={pt} value={pt}>{pt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-fg-slate mb-1.5">Size Availability</label>
              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value)}
                className="w-full px-3 py-2.5 border border-fg-border rounded-[10px] bg-white text-sm"
              >
                <option value="">Any Size</option>
                {allSizes.map((sz) => (
                  <option key={sz} value={sz}>{sz}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-fg-slate mb-1.5">Colourway</label>
              <select
                value={colorFilter}
                onChange={(e) => setColorFilter(e.target.value)}
                className="w-full px-3 py-2.5 border border-fg-border rounded-[10px] bg-white text-sm"
              >
                <option value="">Any Colour</option>
                {allColors.map((col) => (
                  <option key={col} value={col}>{col}</option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-fg-slate">
              Showing {filtered.length} Customisable Products
            </span>
          </div>
          {filtered.length === 0 ? (
            <div className="bg-fg-grey rounded-[20px] border border-fg-border p-12 text-center space-y-3">
              <p className="font-heading text-2xl font-black uppercase">No Matching Products Found</p>
              <p className="text-sm text-fg-slate">
                Try clearing your filters or design a bespoke kit directly in our 2D Kit Designer.
              </p>
              <button onClick={clearFilters} className="fg-btn-secondary px-5 py-2.5 text-xs">
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { formatCurrency } from "@field-gear/shared";
import { AdminShell } from "@/layouts/AdminShell";
import { adminFetch, resolveMediaUrl } from "@/services/api";

interface SportOption { _id: string; name: string }
interface CategoryOption { _id: string; name: string; kind: string }
interface TemplateOption { _id: string; name: string }

interface ProductItem {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  fabricInfo?: string;
  sport?: { _id: string; name: string } | string;
  category?: { _id: string; name: string } | string;
  weDeliverCategory?: { _id: string; name: string } | string;
  productType: string;
  images: { url: string; altText?: string; viewType: string; isPrimary?: boolean }[];
  availableSizes: string[];
  availableColors: { name: string; hex: string }[];
  price: number;
  currency: "GBP" | "USD" | "EUR" | "INR" | "ZAR";
  showPrice: boolean;
  isPublished: boolean;
  enquiryEnabled: boolean;
  isFeatured: boolean;
  customisationEnabled: boolean;
  defaultTemplateId?: { _id: string; name: string } | string;
  isDemoData: boolean;
}

export function ProductsFeature() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [sports, setSports] = useState<SportOption[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [templates, setTemplates] = useState<TemplateOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialQuery);
  const [pubFilter, setPubFilter] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [fabricInfo, setFabricInfo] = useState("");
  const [sportId, setSportId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [weDeliverId, setWeDeliverId] = useState("");
  const [productType, setProductType] = useState("Jerseys");
  const [price, setPrice] = useState(0);
  const [currency, setCurrency] = useState<"GBP" | "USD" | "EUR" | "INR" | "ZAR">("GBP");
  const [showPrice, setShowPrice] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [enquiryEnabled, setEnquiryEnabled] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [customisationEnabled, setCustomisationEnabled] = useState(true);
  const [defaultTemplateId, setDefaultTemplateId] = useState("");
  const [sizesText, setSizesText] = useState("XS, S, M, L, XL, 2XL");
  const [colorsText, setColorsText] = useState("Turf Navy:#0B1F3A, Signal Orange:#FF4B1F");
  const [images, setImages] = useState<{ url: string; altText?: string; viewType: string; isPrimary?: boolean }[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (pubFilter) params.set("published", pubFilter);
      const [pRes, sRes, cRes, tRes] = await Promise.all([
        adminFetch(`/api/admin/products?${params.toString()}`),
        adminFetch("/api/admin/sports"),
        adminFetch("/api/admin/categories"),
        adminFetch("/api/admin/templates"),
      ]);
      const [pJson, sJson, cJson, tJson] = await Promise.all([
        pRes.json(),
        sRes.json(),
        cRes.json(),
        tRes.json(),
      ]);
      setProducts(pJson.items || []);
      setSports(sJson.items || []);
      setCategories(cJson.items || []);
      setTemplates(tJson.items || []);
    } finally {
      setLoading(false);
    }
  }, [search, pubFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openCreate() {
    setEditing(null);
    setName("");
    setShortDescription("");
    setDescription("");
    setFabricInfo("Invista / Lycra technical performance blend");
    setSportId(sports[0]?._id || "");
    setCategoryId(categories.find((c) => c.kind === "product_type")?._id || categories[0]?._id || "");
    setWeDeliverId(categories.find((c) => c.kind === "we_deliver")?._id || "");
    setProductType("Jerseys");
    setPrice(35);
    setCurrency("GBP");
    setShowPrice(true);
    setIsPublished(true);
    setEnquiryEnabled(true);
    setIsFeatured(false);
    setCustomisationEnabled(true);
    setDefaultTemplateId(templates[0]?._id || "");
    setSizesText("XS, S, M, L, XL, 2XL");
    setColorsText("Turf Navy:#0B1F3A, Signal Orange:#FF4B1F");
    setImages([]);
    setError("");
    setDrawerOpen(true);
  }

  function openEdit(p: ProductItem) {
    setEditing(p);
    setName(p.name);
    setShortDescription(p.shortDescription || "");
    setDescription(p.description);
    setFabricInfo(p.fabricInfo || "");
    setSportId(typeof p.sport === "object" && p.sport ? p.sport._id : String(p.sport || ""));
    setCategoryId(typeof p.category === "object" && p.category ? p.category._id : String(p.category || ""));
    setWeDeliverId(typeof p.weDeliverCategory === "object" && p.weDeliverCategory ? p.weDeliverCategory._id : String(p.weDeliverCategory || ""));
    setProductType(p.productType);
    setPrice(p.price);
    setCurrency(p.currency);
    setShowPrice(p.showPrice);
    setIsPublished(p.isPublished);
    setEnquiryEnabled(p.enquiryEnabled);
    setIsFeatured(p.isFeatured);
    setCustomisationEnabled(p.customisationEnabled);
    setDefaultTemplateId(typeof p.defaultTemplateId === "object" && p.defaultTemplateId ? p.defaultTemplateId._id : String(p.defaultTemplateId || ""));
    setSizesText((p.availableSizes || []).join(", "));
    setColorsText((p.availableColors || []).map((c) => `${c.name}:${c.hex}`).join(", "));
    setImages(p.images || []);
    setError("");
    setDrawerOpen(true);
  }

  async function quickToggle(id: string, field: "isPublished" | "showPrice" | "enquiryEnabled" | "isFeatured", val: boolean) {
    const res = await adminFetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: val }),
    });
    if (res.ok) {
      setProducts((prev) => prev.map((item) => (item._id === id ? { ...item, [field]: val } : item)));
    }
  }

  async function handleUploadImage(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "products");
      const res = await adminFetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed");
      setImages((prev) => [
        ...prev,
        { url: json.asset.url, altText: name || "Product photo", viewType: prev.length === 0 ? "front" : "back", isPrimary: prev.length === 0 },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const availableSizes = sizesText.split(",").map((s) => s.trim()).filter(Boolean);
      const availableColors = colorsText
        .split(",")
        .map((part) => {
          const [cName, cHex] = part.split(":").map((x) => x.trim());
          return cName && /^#[0-9A-Fa-f]{6}$/.test(cHex || "") ? { name: cName, hex: cHex! } : null;
        })
        .filter((x): x is { name: string; hex: string } => x !== null);

      const payload = {
        name,
        shortDescription,
        description,
        fabricInfo,
        sport: sportId,
        category: categoryId,
        weDeliverCategory: weDeliverId || null,
        productType,
        images,
        availableSizes,
        availableColors,
        price: Number(price),
        currency,
        showPrice,
        isPublished,
        enquiryEnabled,
        isFeatured,
        customisationEnabled,
        defaultTemplateId: defaultTemplateId || null,
      };

      const url = editing ? `/api/admin/products/${editing._id}` : "/api/admin/products";
      const method = editing ? "PATCH" : "POST";
      const res = await adminFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save product.");
      setDrawerOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product permanently?")) return;
    const res = await adminFetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) await loadData();
  }

  return (
    <AdminShell
      title="Products & Independent Visibility"
      subtitle="Control publication, price visibility and enquiry actions independently. Hidden prices are stripped server-side."
      actions={
        <button onClick={openCreate} className="fg-btn-primary px-4 py-2 text-xs">
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      }
    >
      <div className="bg-white rounded-lg border border-fg-border p-4 mb-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center bg-fg-grey rounded-md px-3 py-2 flex-1 max-w-md">
          <Search className="w-4 h-4 text-fg-slate shrink-0" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products by name or type..." className="bg-transparent text-sm px-2.5 w-full focus:outline-none" />
        </div>
        <select value={pubFilter} onChange={(e) => setPubFilter(e.target.value)} className="px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
          <option value="">All Statuses</option>
          <option value="true">Published Only</option>
          <option value="false">Unpublished / Drafts</option>
        </select>
      </div>

      <div className="bg-white rounded-lg border border-fg-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-fg-grey text-xs uppercase text-fg-slate">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Sport &amp; Type</th>
                <th className="px-4 py-3">Admin Price</th>
                <th className="px-4 py-3">Published</th>
                <th className="px-4 py-3">Show Price</th>
                <th className="px-4 py-3">Enquiry</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fg-border">
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-fg-slate">Loading products...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-fg-slate">No products match your filter.</td></tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="hover:bg-fg-grey/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.images?.[0]?.url ? (
                          <img src={resolveMediaUrl(p.images[0].url)} alt={p.name} className="w-11 h-11 rounded object-cover border border-fg-border bg-fg-grey shrink-0" />
                        ) : (
                          <div className="w-11 h-11 rounded bg-fg-grey border border-fg-border shrink-0" />
                        )}
                        <div>
                          <div className="font-bold text-fg-black flex items-center gap-1.5">
                            {p.name}
                            {p.isDemoData && <span className="text-[10px] px-1.5 py-0.5 rounded bg-fg-grey text-fg-slate font-semibold">DEMO</span>}
                          </div>
                          <div className="text-xs text-fg-slate">/{p.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{typeof p.sport === "object" && p.sport ? p.sport.name : "—"}</div>
                      <div className="text-xs text-fg-slate">{p.productType}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold">{formatCurrency(p.price, p.currency)}</div>
                      <div className="text-[11px] text-fg-slate">
                        {!p.isPublished ? "Hidden (Unpublished)" : p.showPrice ? "Public price visible" : "Displays: Price on Request"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => quickToggle(p._id, "isPublished", !p.isPublished)} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-bold ${p.isPublished ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-fg-slate"}`}>
                        {p.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        {p.isPublished ? "YES" : "NO"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => quickToggle(p._id, "showPrice", !p.showPrice)} className={`px-2.5 py-1 rounded text-xs font-bold ${p.showPrice ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"}`}>
                        {p.showPrice ? "YES" : "NO (POA)"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => quickToggle(p._id, "enquiryEnabled", !p.enquiryEnabled)} className={`px-2.5 py-1 rounded text-xs font-bold ${p.enquiryEnabled ? "bg-orange-100 text-fg-orange" : "bg-slate-200 text-fg-slate"}`}>
                        {p.enquiryEnabled ? "YES" : "NO"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => quickToggle(p._id, "isFeatured", !p.isFeatured)} className={`px-2.5 py-1 rounded text-xs font-bold ${p.isFeatured ? "bg-fg-navy text-white" : "bg-fg-grey text-fg-slate"}`}>
                        {p.isFeatured ? "Featured" : "Standard"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(p)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-fg-border hover:bg-fg-grey text-xs font-semibold mr-2">
                        <Pencil className="w-3.5 h-3.5" />Edit
                      </button>
                      <button onClick={() => handleDelete(p._id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-end">
          <div className="bg-white w-full max-w-2xl h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-fg-border flex items-center justify-between">
              <h2 className="font-heading text-lg font-black uppercase">{editing ? `Edit: ${editing.name}` : "Add New Product"}</h2>
              <button onClick={() => setDrawerOpen(false)} className="p-1 text-fg-slate hover:text-fg-black"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
              {error && <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
              <div className="p-4 rounded-lg bg-fg-grey border border-fg-border space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-fg-navy">Independent Storefront Controls</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="accent-fg-orange w-4 h-4" />Published</label>
                  <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={showPrice} onChange={(e) => setShowPrice(e.target.checked)} className="accent-fg-orange w-4 h-4" />Show Price</label>
                  <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={enquiryEnabled} onChange={(e) => setEnquiryEnabled(e.target.checked)} className="accent-fg-orange w-4 h-4" />Enquiry Enabled</label>
                  <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-fg-orange w-4 h-4" />Featured</label>
                  <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={customisationEnabled} onChange={(e) => setCustomisationEnabled(e.target.checked)} className="accent-fg-orange w-4 h-4" />Customisable</label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase mb-1">Product Name *</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Sport *</label>
                  <select required value={sportId} onChange={(e) => setSportId(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
                    {sports.map((s) => (<option key={s._id} value={s._id}>{s.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Category *</label>
                  <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
                    {categories.map((c) => (<option key={c._id} value={c._id}>{c.name} ({c.kind})</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">We Deliver Division</label>
                  <select value={weDeliverId} onChange={(e) => setWeDeliverId(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
                    <option value="">None</option>
                    {categories.filter((c) => c.kind === "we_deliver").map((c) => (<option key={c._id} value={c._id}>{c.name}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Product Type *</label>
                  <input required value={productType} onChange={(e) => setProductType(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Base Price</label>
                  <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Currency</label>
                  <select value={currency} onChange={(e) => setCurrency(e.target.value as "GBP" | "USD" | "EUR" | "INR" | "ZAR")} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
                    <option value="GBP">GBP (£)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="ZAR">ZAR (R)</option>
                    <option value="INR">INR (₹)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Linked 2D Kit Designer Template</label>
                <select value={defaultTemplateId} onChange={(e) => setDefaultTemplateId(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
                  <option value="">None</option>
                  {templates.map((t) => (<option key={t._id} value={t._id}>{t.name}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Short Summary</label>
                <input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Full Description *</label>
                <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Technical Fabric Information</label>
                <input value={fabricInfo} onChange={(e) => setFabricInfo(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Sizes (comma-separated)</label>
                  <input value={sizesText} onChange={(e) => setSizesText(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Colours (Name:#HEX, ...)</label>
                  <input value={colorsText} onChange={(e) => setColorsText(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
                </div>
              </div>

              <div className="border border-fg-border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase">Product Photographs &amp; Mockups</span>
                  <label className="fg-btn-secondary px-3 py-1.5 text-xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploading ? "Uploading..." : "Upload Photo"}
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUploadImage(f); }} />
                  </label>
                </div>
                <div className="flex gap-2">
                  <input value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} placeholder="Or paste image URL..." className="flex-1 px-3 py-1.5 border border-fg-border rounded text-xs" />
                  <button type="button" onClick={() => { if (!newImageUrl.trim()) return; setImages((prev) => [...prev, { url: newImageUrl.trim(), viewType: prev.length === 0 ? "front" : "back", isPrimary: prev.length === 0 }]); setNewImageUrl(""); }} className="px-3 py-1.5 bg-fg-black text-white rounded text-xs font-bold">
                    Add URL
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {images.map((img, i) => (
                    <div key={i} className="border border-fg-border rounded p-2 bg-fg-grey relative">
                      <img src={resolveMediaUrl(img.url)} alt={img.altText || "Product"} className="w-full h-24 object-contain bg-white rounded mb-2" />
                      <select value={img.viewType} onChange={(e) => setImages((prev) => prev.map((x, idx) => (idx === i ? { ...x, viewType: e.target.value } : x)))} className="w-full text-xs border border-fg-border rounded px-1.5 py-1 bg-white">
                        <option value="front">Front</option>
                        <option value="back">Back</option>
                        <option value="side">Side</option>
                        <option value="detail">Detail</option>
                        <option value="mockup">Mockup</option>
                      </select>
                      <button type="button" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-white rounded-full p-1 text-red-600 shadow">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-fg-border flex justify-end gap-2">
                <button type="button" onClick={() => setDrawerOpen(false)} className="fg-btn-secondary px-4 py-2 text-xs">Cancel</button>
                <button type="submit" disabled={saving} className="fg-btn-primary px-6 py-2 text-xs">{saving ? "Saving..." : "Save Product"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

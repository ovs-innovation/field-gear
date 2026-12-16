"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Palette, Plus, Trash2, Upload } from "lucide-react";
import { KIT_SIZE_OPTIONS } from "@field-gear/shared";
import { useKitDesignerStore } from "@/hooks/useKitDesignerStore";
import { apiFetch, resolveMediaUrl } from "@/services/api";

interface EnquiryFormClientProps {
  sports: string[];
  products: { id: string; name: string; slug: string; sportName: string }[];
  initialProductSlug?: string;
  initialDesignId?: string;
  initialCategory?: string;
  initialSource?: string;
}

export function EnquiryFormClient({
  sports,
  products,
  initialProductSlug,
  initialDesignId,
  initialCategory,
  initialSource,
}: EnquiryFormClientProps) {
  const {
    design,
    savedDesignId,
    uploadedLogos,
    teamMembers,
    addUploadedLogo,
    addTeamMember,
    updateTeamMember,
    removeTeamMember,
  } = useKitDesignerStore();

  const matchedProduct = products.find((p) => p.slug === initialProductSlug);
  const effectiveDesignId = initialDesignId || savedDesignId || "";

  const [fullName, setFullName] = useState("");
  const [companyOrTeamName, setCompanyOrTeamName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("England");
  const [sport, setSport] = useState(
    matchedProduct?.sportName || design.sportName || sports[0] || "Cricket"
  );
  const [productId, setProductId] = useState(matchedProduct?.id || design.productId || "");
  const [quantity, setQuantity] = useState(
    teamMembers.length > 0 ? teamMembers.reduce((a, b) => a + b.quantity, 0) : 10
  );
  const [additionalRequirements, setAdditionalRequirements] = useState(
    initialCategory ? `Division interest: ${initialCategory}. ` : ""
  );
  const [includeTeamRoster, setIncludeTeamRoster] = useState(
    initialSource === "team-builder" || teamMembers.length > 1
  );

  const [attachedDesign, setAttachedDesign] = useState<{
    _id: string;
    designCode: string;
    title: string;
    previewFrontUrl?: string;
    previewBackUrl?: string;
  } | null>(null);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    reference: string;
    companyOrTeamName: string;
    sport: string;
    quantity: number;
  } | null>(null);

  useEffect(() => {
    apiFetch("/api/customer/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.customer) {
          setFullName((v) => v || d.customer.fullName || "");
          setEmail((v) => v || d.customer.email || "");
          setPhone((v) => v || d.customer.phone || "");
          setCompanyOrTeamName((v) => v || d.customer.companyOrTeamName || "");
          setCountry((v) => v || d.customer.country || "England");
        }
      })
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!effectiveDesignId) return;
    apiFetch(`/api/designs?id=${encodeURIComponent(effectiveDesignId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.design) {
          setAttachedDesign(d.design);
          if (d.design.sportName) setSport(d.design.sportName);
        }
      })
      .catch(() => null);
  }, [effectiveDesignId]);

  async function handleLogoUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "customer-logos");
      const res = await apiFetch("/api/upload/logo", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed.");
      addUploadedLogo({
        label: file.name,
        url: json.asset.url,
        filename: json.asset.filename,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Logo upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const selectedProdObj = products.find((p) => p.id === productId);
      const rosterToAttach = includeTeamRoster
        ? teamMembers.map((m) => ({
            memberName: m.memberName,
            playerNumber: m.playerNumber,
            size: m.size,
            quantity: Number(m.quantity),
          }))
        : [];

      const totalQty =
        rosterToAttach.length > 0
          ? rosterToAttach.reduce((s, m) => s + m.quantity, 0)
          : Number(quantity);

      const res = await apiFetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          companyOrTeamName,
          email,
          phone,
          country,
          sport,
          productId: productId || null,
          productName: selectedProdObj?.name || `${sport} Custom Kit`,
          quantity: totalQty,
          savedDesignId: effectiveDesignId || null,
          teamMembers: rosterToAttach,
          uploadedLogos,
          additionalRequirements,
          source:
            initialSource === "team-builder"
              ? "team-builder"
              : effectiveDesignId
                ? "kit-designer"
                : initialProductSlug
                  ? "product-page"
                  : "storefront",
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Enquiry submission failed.");
      setConfirmation(json.enquiry);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit enquiry. Please check your entries."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div className="fg-container py-16">
        <div className="max-w-2xl mx-auto bg-white rounded-lg border-2 border-fg-orange p-8 sm:p-10 text-center space-y-5 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-black uppercase text-fg-black">
            THANK YOU FOR YOUR ENQUIRY.
          </h2>
          <p className="text-base text-fg-slate">Your custom teamwear request has been received.</p>
          <div className="p-4 rounded-md bg-fg-grey border border-fg-border inline-block">
            <div className="text-xs font-bold uppercase tracking-wider text-fg-slate">Enquiry Reference</div>
            <div className="font-heading text-2xl font-black text-fg-orange mt-1">{confirmation.reference}</div>
          </div>
          <p className="text-sm text-fg-black max-w-md mx-auto">
            Our Field Gear team will review your requirements for <strong>{confirmation.companyOrTeamName}</strong> (
            {confirmation.quantity}× {confirmation.sport}) and provide your bespoke quotation shortly.
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-3">
            <Link href="/products" className="fg-btn-secondary px-5 py-2.5 text-xs">Browse Sportswear</Link>
            <Link href="/account" className="fg-btn-primary px-5 py-2.5 text-xs">Track in Customer Portal</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fg-container py-10 lg:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-8 bg-white rounded-lg border border-fg-border p-6 sm:p-8 space-y-6">
          {error && <div className="p-4 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

          <div>
            <h2 className="font-heading text-lg font-black uppercase border-b border-fg-border pb-2 mb-4">
              1. Contact &amp; Club Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Full Name *</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Company / Club / Team Name *</label>
                <input required value={companyOrTeamName} onChange={(e) => setCompanyOrTeamName(e.target.value)} placeholder="e.g. VASTORA Cricket XI" className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Email Address *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Phone / WhatsApp *</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Country *</label>
                <input required value={country} onChange={(e) => setCountry(e.target.value)} placeholder="England, South Africa..." className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Sport *</label>
                <select required value={sport} onChange={(e) => setSport(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm bg-white">
                  {sports.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-heading text-lg font-black uppercase border-b border-fg-border pb-2 mb-4">2. Product &amp; Quantity</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Product / Kit Style</label>
                <select value={productId} onChange={(e) => setProductId(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm bg-white">
                  <option value="">Custom Bespoke Kit / Other</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sportName})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Estimated Total Quantity *</label>
                <input
                  type="number"
                  min={1}
                  required
                  disabled={includeTeamRoster && teamMembers.length > 0}
                  value={includeTeamRoster && teamMembers.length > 0 ? teamMembers.reduce((a, b) => a + b.quantity, 0) : quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm font-bold disabled:bg-fg-grey"
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-fg-grey border border-fg-border space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 font-bold text-sm cursor-pointer">
                <input type="checkbox" checked={includeTeamRoster} onChange={(e) => setIncludeTeamRoster(e.target.checked)} className="accent-fg-orange w-4 h-4" />
                Attach Team Member Names, Numbers &amp; Sizes
              </label>
              <Link href="/team-builder" className="text-xs font-bold uppercase text-fg-orange hover:underline">
                Open Full Team Builder →
              </Link>
            </div>

            {includeTeamRoster && (
              <div className="space-y-2">
                {teamMembers.map((m) => (
                  <div key={m.id} className="grid grid-cols-12 gap-2 items-center">
                    <input value={m.memberName} onChange={(e) => updateTeamMember(m.id, { memberName: e.target.value })} placeholder="Name" className="col-span-5 px-2.5 py-1.5 border border-fg-border rounded bg-white text-xs" />
                    <input value={m.playerNumber} onChange={(e) => updateTeamMember(m.id, { playerNumber: e.target.value })} placeholder="No." className="col-span-2 px-2 py-1.5 border border-fg-border rounded bg-white text-xs" />
                    <select value={m.size} onChange={(e) => updateTeamMember(m.id, { size: e.target.value })} className="col-span-2 px-1.5 py-1.5 border border-fg-border rounded bg-white text-xs">
                      {KIT_SIZE_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <input type="number" min={1} value={m.quantity} onChange={(e) => updateTeamMember(m.id, { quantity: Math.max(1, Number(e.target.value)) })} className="col-span-2 px-2 py-1.5 border border-fg-border rounded bg-white text-xs" />
                    <button type="button" onClick={() => removeTeamMember(m.id)} className="col-span-1 text-red-600 flex justify-center">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                <button type="button" onClick={() => addTeamMember()} className="inline-flex items-center gap-1 text-xs font-bold text-fg-navy hover:text-fg-orange">
                  <Plus className="w-3.5 h-3.5" />
                  Add Team Member Row
                </button>
              </div>
            )}
          </div>

          <div>
            <h2 className="font-heading text-lg font-black uppercase border-b border-fg-border pb-2 mb-3">
              3. Club / Company Logos &amp; Requirements
            </h2>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <label className="fg-btn-secondary px-4 py-2 text-xs cursor-pointer">
                <Upload className="w-4 h-4" />
                {uploading ? "Uploading..." : "Upload Logo (PNG / JPG / SVG)"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleLogoUpload(f);
                  }}
                />
              </label>
              {uploadedLogos.map((l, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-fg-grey border border-fg-border text-xs font-semibold">
                  {l.label}
                </span>
              ))}
            </div>
            <label className="block text-xs font-bold uppercase mb-1">Additional Requirements / Delivery Deadline</label>
            <textarea
              rows={4}
              value={additionalRequirements}
              onChange={(e) => setAdditionalRequirements(e.target.value)}
              placeholder="Tell us about preferred fabric weight, collar style, target tournament date, or delivery country..."
              className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm"
            />
          </div>

          <button type="submit" disabled={submitting} className="w-full fg-btn-primary py-4 text-sm">
            {submitting ? "Submitting Enquiry..." : "Submit Custom Kit Enquiry (No Payment Required)"}
          </button>
        </form>

        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-fg-navy text-white rounded-lg p-6 space-y-4">
            <div className="text-xs font-bold uppercase tracking-widest text-fg-orange">How Field Gear Works</div>
            <h3 className="font-heading text-xl font-black uppercase">Enquiry &amp; Bespoke Quotation</h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>1. Submit your kit specifications or saved 2D design.</li>
              <li>2. Receive a complimentary artwork check &amp; formal quotation.</li>
              <li>3. No automated online checkout or payment — confirm directly with your account manager.</li>
            </ul>
          </div>

          {attachedDesign ? (
            <div className="bg-white rounded-lg border border-fg-border p-5 space-y-3">
              <div className="text-xs font-bold uppercase text-fg-orange">
                Attached Custom Design ({attachedDesign.designCode})
              </div>
              <div className="font-bold text-sm">{attachedDesign.title}</div>
              <div className="grid grid-cols-2 gap-3">
                {attachedDesign.previewFrontUrl && (
                  <img src={resolveMediaUrl(attachedDesign.previewFrontUrl)} alt="Front preview" className="w-full h-36 object-contain bg-fg-grey rounded border border-fg-border" />
                )}
                {attachedDesign.previewBackUrl && (
                  <img src={resolveMediaUrl(attachedDesign.previewBackUrl)} alt="Back preview" className="w-full h-36 object-contain bg-fg-grey rounded border border-fg-border" />
                )}
              </div>
            </div>
          ) : (
            <div className="bg-fg-grey rounded-lg border border-fg-border p-5 space-y-3">
              <div className="font-heading text-sm font-black uppercase">Want to preview your colours first?</div>
              <p className="text-xs text-fg-slate">
                Use our interactive 2D Kit Designer to place your logo, player numbers and patterns before submitting.
              </p>
              <Link href="/design-your-kit" className="fg-btn-secondary w-full py-2.5 text-xs">
                <Palette className="w-4 h-4" />
                Open Kit Designer
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

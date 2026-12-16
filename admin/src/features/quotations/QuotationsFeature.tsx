"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle, Download, Plus, Send, X, XCircle } from "lucide-react";
import { formatCurrency } from "@field-gear/shared";
import { AdminShell } from "@/layouts/AdminShell";
import { adminApiUrl, adminFetch } from "@/services/api";

interface QuotationItem {
  _id: string;
  quotationReference: string;
  enquiryId: { _id: string; reference: string; companyOrTeamName: string; sport: string };
  customerSnapshot: { fullName: string; companyOrTeamName: string; email: string; country: string };
  subtotal: number;
  totalAmount: number;
  currency: string;
  validityDate: string;
  status: "Draft" | "Sent" | "Approved" | "Rejected" | "Expired";
  emailDeliveryStatus?: string;
}

interface EnquiryBrief {
  _id: string;
  reference: string;
  companyOrTeamName: string;
  fullName: string;
  sport: string;
  productName?: string;
  quantity: number;
  teamMembers?: { size: string; quantity: number }[];
}

export function QuotationsFeature() {
  const searchParams = useSearchParams();
  const createForId = searchParams.get("createFor") || "";

  const [quotations, setQuotations] = useState<QuotationItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryBrief[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const [selectedEnquiryId, setSelectedEnquiryId] = useState("");
  const [currency, setCurrency] = useState<"GBP" | "USD" | "EUR" | "INR" | "ZAR">("GBP");
  const [validityDate, setValidityDate] = useState(() =>
    new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0]
  );
  const [productName, setProductName] = useState("Custom Team Jersey");
  const [description, setDescription] = useState("Full sublimation + crest & player numbers");
  const [unitPrice, setUnitPrice] = useState(35);
  const [quantity, setQuantity] = useState(10);
  const [sizeBreakdown, setSizeBreakdown] = useState("");
  const [shippingCharge, setShippingCharge] = useState(15);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [taxRate, setTaxRate] = useState(0);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      const [qRes, eRes] = await Promise.all([
        adminFetch(`/api/admin/quotations?${params.toString()}`),
        adminFetch("/api/admin/enquiries"),
      ]);
      const [qJson, eJson] = await Promise.all([qRes.json(), eRes.json()]);
      setQuotations(qJson.items || []);
      setEnquiries(eJson.items || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const prefillFromEnquiry = useCallback((enq: EnquiryBrief) => {
    setSelectedEnquiryId(enq._id);
    setProductName(enq.productName || `${enq.sport} Custom Kit`);
    setQuantity(enq.quantity || 1);
    if (enq.teamMembers && enq.teamMembers.length > 0) {
      const counts: Record<string, number> = {};
      for (const m of enq.teamMembers) {
        counts[m.size] = (counts[m.size] || 0) + m.quantity;
      }
      setSizeBreakdown(Object.entries(counts).map(([sz, c]) => `${sz}×${c}`).join(", "));
    } else {
      setSizeBreakdown("");
    }
    setModalOpen(true);
  }, []);

  useEffect(() => {
    if (createForId && enquiries.length > 0) {
      const found = enquiries.find((e) => e._id === createForId);
      if (found) prefillFromEnquiry(found);
    }
  }, [createForId, enquiries, prefillFromEnquiry]);

  async function handleCreateQuotation(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await adminFetch("/api/admin/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryId: selectedEnquiryId,
          currency,
          validityDate,
          lineItems: [
            { productName, description, unitPrice: Number(unitPrice), quantity: Number(quantity), sizeBreakdown },
          ],
          additionalCharges: [],
          discountAmount: Number(discountAmount),
          shippingCharge: Number(shippingCharge),
          taxRate: Number(taxRate),
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to generate quotation.");
      setModalOpen(false);
      setFeedback(`Quotation ${json.item.quotationReference} created.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  }

  async function sendQuotation(id: string) {
    setFeedback("");
    const res = await adminFetch(`/api/admin/quotations/${id}/send`, { method: "POST" });
    const json = await res.json();
    if (res.ok) {
      setFeedback(`${json.item.quotationReference} marked Sent. ${json.emailStatus?.message || ""}`);
      await loadData();
    }
  }

  async function updateStatus(id: string, nextStatus: string) {
    const res = await adminFetch(`/api/admin/quotations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) await loadData();
  }

  return (
    <AdminShell
      title="Quotation Management"
      subtitle="Generate bespoke quotations with PDF export and email dispatch. No online payments are processed."
      actions={
        <button onClick={() => { if (enquiries[0]) prefillFromEnquiry(enquiries[0]); else setModalOpen(true); }} className="fg-btn-primary px-4 py-2 text-xs">
          <Plus className="w-4 h-4" />
          New Quotation
        </button>
      }
    >
      {feedback && (
        <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex justify-between items-center">
          <span>{feedback}</span>
          <button onClick={() => setFeedback("")}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="bg-white rounded-lg border border-fg-border p-4 mb-4 flex justify-between items-center">
        <span className="text-xs font-bold uppercase text-fg-slate">Filter by Quotation Status</span>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
          <option value="">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Sent">Sent</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Expired">Expired</option>
        </select>
      </div>

      <div className="bg-white rounded-lg border border-fg-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-fg-grey text-xs uppercase text-fg-slate">
              <tr>
                <th className="px-4 py-3">Quote Ref</th>
                <th className="px-4 py-3">Enquiry &amp; Team</th>
                <th className="px-4 py-3">Total Amount</th>
                <th className="px-4 py-3">Valid Until</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fg-border">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-fg-slate">Loading quotations...</td></tr>
              ) : quotations.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-fg-slate">No quotations created yet.</td></tr>
              ) : (
                quotations.map((q) => (
                  <tr key={q._id} className="hover:bg-fg-grey/40">
                    <td className="px-4 py-3 font-bold text-fg-navy">{q.quotationReference}</td>
                    <td className="px-4 py-3">
                      <div className="font-bold">{q.customerSnapshot.companyOrTeamName}</div>
                      <div className="text-xs text-fg-slate">{q.enquiryId?.reference || "Enquiry"} • {q.customerSnapshot.email}</div>
                      {q.emailDeliveryStatus && <div className="text-[11px] text-fg-slate mt-0.5">{q.emailDeliveryStatus}</div>}
                    </td>
                    <td className="px-4 py-3 font-black">{formatCurrency(q.totalAmount, q.currency)}</td>
                    <td className="px-4 py-3 text-xs">{new Date(q.validityDate).toLocaleDateString("en-GB")}</td>
                    <td className="px-4 py-3"><span className="px-2 py-0.5 rounded text-xs font-bold bg-fg-grey border border-fg-border">{q.status}</span></td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <a href={adminApiUrl(`/api/admin/quotations/${q._id}/pdf`)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-fg-border hover:bg-fg-grey text-xs font-semibold">
                        <Download className="w-3.5 h-3.5" />PDF
                      </a>
                      <button onClick={() => sendQuotation(q._id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-fg-orange text-white hover:bg-fg-orange-hover text-xs font-semibold">
                        <Send className="w-3.5 h-3.5" />Send
                      </button>
                      <button onClick={() => updateStatus(q._id, "Approved")} title="Mark Approved" className="inline-flex items-center p-1.5 rounded border border-emerald-300 text-emerald-700 hover:bg-emerald-50">
                        <CheckCircle className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => updateStatus(q._id, "Rejected")} title="Mark Rejected" className="inline-flex items-center p-1.5 rounded border border-red-300 text-red-600 hover:bg-red-50">
                        <XCircle className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-fg-border w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-fg-border flex items-center justify-between">
              <h2 className="font-heading text-lg font-black uppercase">Create Custom Quotation</h2>
              <button onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateQuotation} className="p-6 overflow-y-auto space-y-4">
              {error && <div className="p-3 rounded bg-red-50 text-red-700 text-sm">{error}</div>}
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Linked Enquiry *</label>
                <select
                  required
                  value={selectedEnquiryId}
                  onChange={(e) => {
                    const found = enquiries.find((x) => x._id === e.target.value);
                    if (found) prefillFromEnquiry(found);
                  }}
                  className="w-full px-3 py-2 border border-fg-border rounded-md text-sm bg-white"
                >
                  <option value="">Select Enquiry...</option>
                  {enquiries.map((e) => (
                    <option key={e._id} value={e._id}>{e.reference} — {e.companyOrTeamName} ({e.quantity}× {e.sport})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Valid Until *</label>
                  <input type="date" required value={validityDate} onChange={(e) => setValidityDate(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded-md text-sm" />
                </div>
              </div>
              <div className="p-4 bg-fg-grey rounded-lg border border-fg-border space-y-3">
                <div className="text-xs font-bold uppercase text-fg-navy">Line Item Details</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="Product Name" className="px-3 py-2 border border-fg-border rounded bg-white text-sm" />
                  <input value={sizeBreakdown} onChange={(e) => setSizeBreakdown(e.target.value)} placeholder="Size breakdown (e.g. M×4, L×5)" className="px-3 py-2 border border-fg-border rounded bg-white text-sm" />
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">Unit Price</label>
                    <input type="number" min={0} step="0.01" required value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} className="w-full px-3 py-2 border border-fg-border rounded bg-white text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase mb-1">Quantity</label>
                    <input type="number" min={1} required value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-full px-3 py-2 border border-fg-border rounded bg-white text-sm" />
                  </div>
                </div>
                <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Customisation / fabric spec" className="w-full px-3 py-2 border border-fg-border rounded bg-white text-sm" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Shipping</label>
                  <input type="number" min={0} step="0.01" value={shippingCharge} onChange={(e) => setShippingCharge(Number(e.target.value))} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Discount</label>
                  <input type="number" min={0} step="0.01" value={discountAmount} onChange={(e) => setDiscountAmount(Number(e.target.value))} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Tax (%)</label>
                  <input type="number" min={0} max={100} step="0.1" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Notes to Customer</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              </div>
              <div className="pt-4 border-t border-fg-border flex justify-between items-center">
                <div className="text-sm font-bold">
                  Estimated Total:{" "}
                  <span className="text-fg-orange text-lg">
                    {formatCurrency(Math.max(0, unitPrice * quantity + shippingCharge - discountAmount) * (1 + taxRate / 100), currency)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setModalOpen(false)} className="fg-btn-secondary px-4 py-2 text-xs">Cancel</button>
                  <button type="submit" disabled={saving} className="fg-btn-primary px-5 py-2 text-xs">{saving ? "Generating..." : "Create Quotation"}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

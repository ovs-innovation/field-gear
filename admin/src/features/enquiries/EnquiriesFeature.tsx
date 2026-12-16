"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Download,
  ExternalLink,
  FileSpreadsheet,
  Mail,
  MessageSquarePlus,
  Search,
  X,
} from "lucide-react";
import { ENQUIRY_STATUSES } from "@field-gear/shared";
import { AdminShell } from "@/layouts/AdminShell";
import { adminApiUrl, adminFetch, resolveMediaUrl } from "@/services/api";

interface EnquiryRow {
  _id: string;
  reference: string;
  fullName: string;
  companyOrTeamName: string;
  email: string;
  phone: string;
  country: string;
  sport: string;
  productName?: string;
  quantity: number;
  status: string;
  source: string;
  teamMembers: { memberName: string; playerNumber?: string; size: string; quantity: number }[];
  uploadedLogos: { label: string; url: string; filename: string }[];
  designSnapshot?: {
    designCode?: string;
    title?: string;
    garmentSilhouette?: string;
    zones?: Record<string, string>;
    patternName?: string;
    previewFrontUrl?: string;
    previewBackUrl?: string;
  };
  additionalRequirements?: string;
  internalNotes?: { note: string; authorName: string; createdAt: string }[];
  createdAt: string;
}

export function EnquiriesFeature() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<EnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [status, setStatus] = useState(searchParams.get("status") || "");
  const [sport, setSport] = useState("");
  const [country, setCountry] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [selected, setSelected] = useState<EnquiryRow | null>(null);
  const [noteInput, setNoteInput] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (status) params.set("status", status);
      if (sport.trim()) params.set("sport", sport.trim());
      if (country.trim()) params.set("country", country.trim());
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);
      const res = await adminFetch(`/api/admin/enquiries?${params.toString()}`);
      const json = await res.json();
      setItems(json.items || []);
    } finally {
      setLoading(false);
    }
  }, [q, status, sport, country, dateFrom, dateTo]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  function openDetail(item: EnquiryRow) {
    setSelected(item);
    setNewStatus(item.status);
    setNoteInput("");
  }

  async function saveUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await adminFetch(`/api/admin/enquiries/${selected._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, internalNote: noteInput }),
      });
      const json = await res.json();
      if (res.ok && json.item) {
        setSelected(json.item);
        setNoteInput("");
        await loadEnquiries();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title="Enquiry Management"
      subtitle="Review custom kit designs, team rosters, uploaded logos and dispatch quotations."
    >
      <div className="bg-white rounded-lg border border-fg-border p-4 mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="lg:col-span-2 flex items-center bg-fg-grey rounded-md px-3 py-2">
          <Search className="w-4 h-4 text-fg-slate shrink-0" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ref, team, customer, email..." className="bg-transparent text-sm px-2 w-full focus:outline-none" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
          <option value="">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
        </select>
        <input value={sport} onChange={(e) => setSport(e.target.value)} placeholder="Filter sport..." className="px-3 py-2 border border-fg-border rounded-md text-sm" />
        <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Filter country..." className="px-3 py-2 border border-fg-border rounded-md text-sm" />
        <div className="flex gap-2">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-1/2 px-2 py-2 border border-fg-border rounded-md text-xs" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-1/2 px-2 py-2 border border-fg-border rounded-md text-xs" />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-fg-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-fg-grey text-xs uppercase text-fg-slate">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Customer / Team</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Sport &amp; Product</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Design / Roster</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fg-border">
              {loading ? (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-fg-slate">Loading enquiries...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-fg-slate">No enquiries found.</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-fg-grey/40">
                    <td className="px-4 py-3 font-bold text-fg-navy">
                      {item.reference}
                      <div className="text-[11px] font-normal text-fg-slate">{new Date(item.createdAt).toLocaleDateString("en-GB")}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold">{item.companyOrTeamName}</div>
                      <div className="text-xs text-fg-slate">{item.fullName} • {item.email}</div>
                    </td>
                    <td className="px-4 py-3">{item.country}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{item.sport}</div>
                      <div className="text-xs text-fg-slate">{item.productName || "Custom Kit"}</div>
                    </td>
                    <td className="px-4 py-3 font-bold">{item.quantity}</td>
                    <td className="px-4 py-3 text-xs">
                      <div>{item.designSnapshot?.designCode ? `Design ${item.designSnapshot.designCode}` : "No kit file"}</div>
                      <div className="text-fg-slate">{item.teamMembers?.length || 0} named players</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-fg-grey border border-fg-border">{item.status}</span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button onClick={() => openDetail(item)} className="fg-btn-secondary px-3 py-1.5 text-xs mr-2">Inspect</button>
                      <button onClick={() => router.push(`/quotations?createFor=${encodeURIComponent(item._id)}`)} className="fg-btn-primary px-3 py-1.5 text-xs">Quote</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-end">
          <div className="bg-white w-full max-w-3xl h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-fg-border flex items-center justify-between bg-fg-black text-white">
              <div>
                <span className="text-xs font-bold uppercase text-fg-orange">Enquiry Reference {selected.reference}</span>
                <h2 className="font-heading text-lg font-black uppercase">{selected.companyOrTeamName}</h2>
              </div>
              <div className="flex items-center gap-2">
                <a href={adminApiUrl(`/api/admin/enquiries/${selected._id}/export`)} className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </a>
                <button onClick={() => setSelected(null)} className="p-1.5 text-white/70 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-lg bg-fg-grey border border-fg-border text-sm">
                <div>
                  <div className="text-xs font-bold uppercase text-fg-slate mb-1">Customer Contact</div>
                  <div className="font-bold">{selected.fullName}</div>
                  <div>{selected.companyOrTeamName}</div>
                  <div>{selected.email}</div>
                  <div>{selected.phone}</div>
                  <div>{selected.country}</div>
                  <a href={`mailto:${selected.email}?subject=Re: Field Gear Enquiry ${selected.reference}`} className="inline-flex items-center gap-1.5 text-xs font-bold text-fg-orange mt-2 hover:underline">
                    <Mail className="w-3.5 h-3.5" />Email Customer Directly
                  </a>
                </div>
                <div>
                  <div className="text-xs font-bold uppercase text-fg-slate mb-1">Requested Specification</div>
                  <div><span className="text-fg-slate">Sport:</span> <strong>{selected.sport}</strong></div>
                  <div><span className="text-fg-slate">Product:</span> <strong>{selected.productName || "Custom Kit"}</strong></div>
                  <div><span className="text-fg-slate">Total Quantity:</span> <strong>{selected.quantity} units</strong></div>
                  <div><span className="text-fg-slate">Source:</span> <strong>{selected.source}</strong></div>
                  <button onClick={() => router.push(`/quotations?createFor=${encodeURIComponent(selected._id)}`)} className="fg-btn-primary px-3 py-1.5 text-xs mt-3">
                    <FileSpreadsheet className="w-3.5 h-3.5" />Create Quotation
                  </button>
                </div>
              </div>

              {selected.designSnapshot && (
                <div className="border border-fg-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-heading text-sm font-black uppercase">Custom Kit Design ({selected.designSnapshot.designCode || "Saved"})</h3>
                    <span className="text-xs text-fg-slate">Pattern: {selected.designSnapshot.patternName || "Solid"}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selected.designSnapshot.previewFrontUrl && (
                      <div className="bg-fg-grey p-3 rounded border border-fg-border text-center">
                        <div className="text-xs font-bold uppercase mb-2">Front Mockup</div>
                        <img src={resolveMediaUrl(selected.designSnapshot.previewFrontUrl)} alt="Front custom design" className="max-h-60 mx-auto object-contain" />
                      </div>
                    )}
                    {selected.designSnapshot.previewBackUrl && (
                      <div className="bg-fg-grey p-3 rounded border border-fg-border text-center">
                        <div className="text-xs font-bold uppercase mb-2">Back Mockup</div>
                        <img src={resolveMediaUrl(selected.designSnapshot.previewBackUrl)} alt="Back custom design" className="max-h-60 mx-auto object-contain" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selected.uploadedLogos?.length > 0 && (
                <div className="border border-fg-border rounded-lg p-4">
                  <h3 className="font-heading text-sm font-black uppercase mb-3">Uploaded Logos &amp; Artwork ({selected.uploadedLogos.length})</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {selected.uploadedLogos.map((logo, idx) => (
                      <a key={idx} href={resolveMediaUrl(logo.url)} target="_blank" rel="noreferrer" className="p-2 border border-fg-border rounded bg-fg-grey hover:border-fg-orange text-center block">
                        <img src={resolveMediaUrl(logo.url)} alt={logo.label} className="h-16 mx-auto object-contain mb-1" />
                        <div className="text-[11px] font-bold truncate flex items-center justify-center gap-1">
                          <span>{logo.label}</span>
                          <ExternalLink className="w-3 h-3" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {selected.teamMembers?.length > 0 && (
                <div className="border border-fg-border rounded-lg overflow-hidden">
                  <div className="px-4 py-3 bg-fg-grey border-b border-fg-border font-heading text-sm font-black uppercase">
                    Team Member Sizing Breakdown ({selected.teamMembers.length} players)
                  </div>
                  <table className="w-full text-sm text-left">
                    <thead className="bg-white text-xs uppercase text-fg-slate border-b border-fg-border">
                      <tr>
                        <th className="px-4 py-2">Member Name</th>
                        <th className="px-4 py-2">Number</th>
                        <th className="px-4 py-2">Size</th>
                        <th className="px-4 py-2">Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-fg-border">
                      {selected.teamMembers.map((m, i) => (
                        <tr key={i}>
                          <td className="px-4 py-2 font-semibold">{m.memberName}</td>
                          <td className="px-4 py-2">{m.playerNumber || "—"}</td>
                          <td className="px-4 py-2 font-bold">{m.size}</td>
                          <td className="px-4 py-2">{m.quantity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {selected.additionalRequirements && (
                <div className="p-4 rounded-lg border border-fg-border bg-white">
                  <div className="text-xs font-bold uppercase text-fg-slate mb-1">Additional Customer Requirements</div>
                  <p className="text-sm whitespace-pre-wrap">{selected.additionalRequirements}</p>
                </div>
              )}

              <form onSubmit={saveUpdate} className="p-4 rounded-lg border border-fg-border bg-fg-grey space-y-3">
                <span className="font-heading text-sm font-black uppercase">Update Status &amp; Internal Notes</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="px-3 py-2 border border-fg-border rounded-md text-sm bg-white">
                    {ENQUIRY_STATUSES.map((s) => (<option key={s} value={s}>{s}</option>))}
                  </select>
                  <button type="submit" disabled={saving} className="fg-btn-primary px-4 py-2 text-xs">
                    <MessageSquarePlus className="w-4 h-4" />
                    {saving ? "Saving..." : "Save Status & Note"}
                  </button>
                </div>
                <textarea rows={2} value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder="Add an internal team note..." className="w-full px-3 py-2 border border-fg-border rounded-md text-sm bg-white" />
                {selected.internalNotes && selected.internalNotes.length > 0 && (
                  <div className="space-y-2 pt-2">
                    {selected.internalNotes.map((n, idx) => (
                      <div key={idx} className="p-2.5 rounded bg-white border border-fg-border text-xs">
                        <div className="font-bold text-fg-navy">{n.authorName} • {new Date(n.createdAt).toLocaleString("en-GB")}</div>
                        <div className="mt-0.5 text-fg-black">{n.note}</div>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

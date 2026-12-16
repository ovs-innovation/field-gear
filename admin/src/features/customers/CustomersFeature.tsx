"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { AdminShell } from "@/layouts/AdminShell";
import { adminFetch, resolveMediaUrl } from "@/services/api";

interface CustomerRow {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  companyOrTeamName?: string;
  country?: string;
  primarySport?: string;
  isRegistered: boolean;
  enquiriesCount: number;
  savedDesignsCount: number;
  createdAt: string;
}

export function CustomersFeature() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState<{
    customer: CustomerRow;
    enquiries: { _id: string; reference: string; sport: string; quantity: number; status: string }[];
    designs: { _id: string; designCode: string; title: string; previewFrontUrl?: string }[];
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      const res = await adminFetch(`/api/admin/customers?${params.toString()}`);
      const json = await res.json();
      setCustomers(json.items || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  async function inspectCustomer(id: string) {
    const res = await adminFetch(`/api/admin/customers/${id}`);
    if (res.ok) setDetail(await res.json());
  }

  return (
    <AdminShell
      title="Customers & Clubs"
      subtitle="View registered customer accounts, guest enquiry contacts, saved kit designs and enquiry history."
    >
      <div className="bg-white rounded-lg border border-fg-border p-4 mb-4">
        <div className="flex items-center bg-fg-grey rounded-md px-3 py-2 max-w-md">
          <Search className="w-4 h-4 text-fg-slate shrink-0" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email or team..." className="bg-transparent text-sm px-2.5 w-full focus:outline-none" />
        </div>
      </div>

      <div className="bg-white rounded-lg border border-fg-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-fg-grey text-xs uppercase text-fg-slate">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Club / Company</th>
                <th className="px-4 py-3">Country</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">Enquiries</th>
                <th className="px-4 py-3">Saved Kits</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fg-border">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-fg-slate">Loading customers...</td></tr>
              ) : customers.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-fg-slate">No customers found.</td></tr>
              ) : (
                customers.map((c) => (
                  <tr key={c._id} className="hover:bg-fg-grey/40">
                    <td className="px-4 py-3"><div className="font-bold">{c.fullName}</div><div className="text-xs text-fg-slate">{c.email}</div></td>
                    <td className="px-4 py-3">{c.companyOrTeamName || "—"}</td>
                    <td className="px-4 py-3">{c.country || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${c.isRegistered ? "bg-emerald-100 text-emerald-800" : "bg-fg-grey text-fg-slate"}`}>
                        {c.isRegistered ? "Registered" : "Guest Contact"}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold">{c.enquiriesCount}</td>
                    <td className="px-4 py-3 font-bold">{c.savedDesignsCount}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => inspectCustomer(c._id)} className="fg-btn-secondary px-3 py-1.5 text-xs">View Profile</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-fg-border w-full max-w-2xl max-h-[85vh] flex flex-col">
            <div className="px-6 py-4 border-b border-fg-border flex items-center justify-between">
              <div>
                <h2 className="font-heading text-lg font-black uppercase">{detail.customer.fullName}</h2>
                <p className="text-xs text-fg-slate">{detail.customer.email} • {detail.customer.companyOrTeamName || "Independent"}</p>
              </div>
              <button onClick={() => setDetail(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              <div>
                <h3 className="font-bold uppercase text-xs text-fg-slate mb-2">Enquiries ({detail.enquiries.length})</h3>
                {detail.enquiries.length === 0 ? <p className="text-fg-slate">No enquiries yet.</p> : (
                  <div className="space-y-2">
                    {detail.enquiries.map((e) => (
                      <div key={e._id} className="p-3 rounded bg-fg-grey flex justify-between items-center">
                        <span><strong>{e.reference}</strong> — {e.sport} ({e.quantity} kits)</span>
                        <span className="text-xs font-bold">{e.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-bold uppercase text-xs text-fg-slate mb-2">Saved Kit Designs ({detail.designs.length})</h3>
                {detail.designs.length === 0 ? <p className="text-fg-slate">No saved kit designs yet.</p> : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {detail.designs.map((d) => (
                      <div key={d._id} className="p-2 rounded border border-fg-border bg-fg-grey text-center">
                        {d.previewFrontUrl && <img src={resolveMediaUrl(d.previewFrontUrl)} alt={d.title} className="h-28 mx-auto object-contain mb-1" />}
                        <div className="text-xs font-bold truncate">{d.title}</div>
                        <div className="text-[11px] text-fg-slate">{d.designCode}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

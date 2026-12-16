"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { AdminShell } from "@/layouts/AdminShell";
import { adminFetch } from "@/services/api";

interface ContactMsg {
  _id: string;
  reference: string;
  fullName: string;
  companyOrClub?: string;
  email: string;
  phone?: string;
  country?: string;
  enquiryType: string;
  subject: string;
  message: string;
  status: "New" | "In Progress" | "Resolved";
  internalNote?: string;
  createdAt: string;
}

export default function AdminContactEnquiriesPage() {
  const [items, setItems] = useState<ContactMsg[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      const res = await adminFetch(`/api/admin/contact-enquiries?${params.toString()}`);
      const json = await res.json();
      setItems(json.items || []);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: string) {
    const res = await adminFetch(`/api/admin/contact-enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) load();
  }

  return (
    <AdminShell
      title="Contact Enquiries"
      subtitle="General, corporate, school, league and CSR messages submitted through the Contact Us page."
    >
      <div className="bg-white rounded-lg border border-fg-border p-4 mb-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex items-center bg-fg-grey rounded-md px-3 py-2 flex-1 max-w-md">
          <Search className="w-4 h-4 text-fg-slate shrink-0" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ref, name, email or subject..."
            className="bg-transparent text-sm px-2.5 w-full focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-fg-border rounded-md text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="New">New</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="p-8 bg-white rounded-lg border border-fg-border text-center text-fg-slate">
            Loading messages...
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 bg-white rounded-lg border border-fg-border text-center text-fg-slate">
            No contact messages yet.
          </div>
        ) : (
          items.map((m) => (
            <div
              key={m._id}
              className="bg-white rounded-lg border border-fg-border p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold uppercase text-fg-orange mr-2">
                    {m.reference} • {m.enquiryType}
                  </span>
                  <span className="text-xs text-fg-slate">
                    {new Date(m.createdAt).toLocaleString("en-GB")}
                  </span>
                  <h3 className="font-heading text-base font-black uppercase mt-1">
                    {m.subject}
                  </h3>
                </div>
                <select
                  value={m.status}
                  onChange={(e) => updateStatus(m._id, e.target.value)}
                  className="px-3 py-1.5 border border-fg-border rounded-md text-xs font-bold bg-fg-grey"
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <p className="text-sm text-fg-black whitespace-pre-wrap">
                {m.message}
              </p>
              <div className="text-xs text-fg-slate pt-2 border-t border-fg-border flex flex-wrap gap-4">
                <span>
                  From: <strong>{m.fullName}</strong>{" "}
                  {m.companyOrClub ? `(${m.companyOrClub})` : ""}
                </span>
                <span>Email: {m.email}</span>
                {m.phone && <span>Phone: {m.phone}</span>}
                {m.country && <span>Country: {m.country}</span>}
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}

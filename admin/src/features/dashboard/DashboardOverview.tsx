"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileSpreadsheet,
  FolderKanban,
  Mail,
  Package,
  Users,
} from "lucide-react";
import { AdminShell } from "@/layouts/AdminShell";
import { adminFetch } from "@/services/api";

interface OverviewData {
  stats: {
    totalPublishedProducts: number;
    totalProducts: number;
    totalCategories: number;
    totalSports: number;
    totalCustomers: number;
    totalEnquiries: number;
    newEnquiries: number;
    underReviewEnquiries: number;
    quotationsSent: number;
    completedEnquiries: number;
    pendingContactEnquiries: number;
  };
  recentEnquiries: {
    id: string;
    reference: string;
    fullName: string;
    companyOrTeamName: string;
    sport: string;
    country: string;
    quantity: number;
    status: string;
    createdAt: string;
  }[];
  recentCustomers: {
    id: string;
    fullName: string;
    email: string;
    companyOrTeamName?: string;
    country?: string;
    isRegistered: boolean;
    createdAt: string;
  }[];
  charts: {
    enquiriesBySport: { sport: string; count: number; totalQty: number }[];
    enquiriesByStatus: { status: string; count: number }[];
  };
}

const STATUS_BADGE: Record<string, string> = {
  New: "bg-orange-100 text-fg-orange border-orange-200",
  "Under Review": "bg-blue-100 text-blue-800 border-blue-200",
  Contacted: "bg-indigo-100 text-indigo-800 border-indigo-200",
  "Quotation Sent": "bg-purple-100 text-purple-800 border-purple-200",
  Approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Rejected: "bg-red-100 text-red-700 border-red-200",
  Completed: "bg-slate-200 text-fg-black border-slate-300",
};

export function DashboardOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/api/admin/overview")
      .then(async (r) => {
        if (!r.ok) throw new Error("Failed to load overview metrics");
        return r.json();
      })
      .then((json) => setData(json))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const cards = data
    ? [
        { label: "Published Products", value: data.stats.totalPublishedProducts, sub: `${data.stats.totalProducts} total in catalogue`, icon: Package, href: "/products" },
        { label: "Total Categories", value: data.stats.totalCategories, sub: `${data.stats.totalSports} active sports`, icon: FolderKanban, href: "/categories" },
        { label: "Total Customers", value: data.stats.totalCustomers, sub: "Registered & enquiry contacts", icon: Users, href: "/customers" },
        { label: "Total Enquiries", value: data.stats.totalEnquiries, sub: `${data.stats.pendingContactEnquiries} new contact messages`, icon: ClipboardList, href: "/enquiries" },
        { label: "New Enquiries", value: data.stats.newEnquiries, sub: "Awaiting first review", icon: Mail, accent: true, href: "/enquiries?status=New" },
        { label: "Under Review", value: data.stats.underReviewEnquiries, sub: "Active design / sizing checks", icon: Clock, href: "/enquiries?status=Under%20Review" },
        { label: "Quotations Sent", value: data.stats.quotationsSent, sub: "Sent or approved quotes", icon: FileSpreadsheet, href: "/quotations" },
        { label: "Completed Enquiries", value: data.stats.completedEnquiries, sub: "Fulfilled custom kit orders", icon: CheckCircle2, href: "/enquiries?status=Completed" },
      ]
    : [];

  const maxSportCount = Math.max(1, ...(data?.charts.enquiriesBySport.map((s) => s.count) || [1]));

  return (
    <AdminShell
      title="Dashboard Overview"
      subtitle="Live MongoDB business metrics across catalogue, enquiries and quotations via Express Backend."
      actions={
        <>
          <Link href="/products" className="fg-btn-secondary px-4 py-2 text-xs">Manage Products</Link>
          <Link href="/enquiries" className="fg-btn-primary px-4 py-2 text-xs">Review Enquiries</Link>
        </>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="h-28 bg-white rounded-lg border border-fg-border animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
      ) : (
        data && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {cards.map((c) => {
                const Icon = c.icon;
                return (
                  <Link
                    key={c.label}
                    href={c.href}
                    className={`bg-white rounded-lg border p-5 transition-colors hover:border-fg-black ${
                      c.accent ? "border-fg-orange" : "border-fg-border"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-fg-slate">{c.label}</p>
                        <p className="font-heading text-3xl font-black text-fg-black mt-2">{c.value}</p>
                      </div>
                      <div className={`p-2.5 rounded-md ${c.accent ? "bg-fg-orange text-white" : "bg-fg-grey text-fg-navy"}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-xs text-fg-slate mt-2">{c.sub}</p>
                  </Link>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg border border-fg-border p-5">
                <h2 className="font-heading text-sm font-black uppercase tracking-wider mb-4">Enquiries by Sport</h2>
                {data.charts.enquiriesBySport.length === 0 ? (
                  <p className="text-sm text-fg-slate py-8 text-center">No enquiry data recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {data.charts.enquiriesBySport.map((row) => (
                      <div key={row.sport}>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span>{row.sport}</span>
                          <span className="text-fg-slate">{row.count} enquiries ({row.totalQty} kits)</span>
                        </div>
                        <div className="h-2.5 bg-fg-grey rounded-full overflow-hidden">
                          <div className="h-full bg-fg-orange rounded-full" style={{ width: `${Math.round((row.count / maxSportCount) * 100)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-lg border border-fg-border p-5">
                <h2 className="font-heading text-sm font-black uppercase tracking-wider mb-4">Enquiry Pipeline Breakdown</h2>
                {data.charts.enquiriesByStatus.length === 0 ? (
                  <p className="text-sm text-fg-slate py-8 text-center">No pipeline metrics available yet.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {data.charts.enquiriesByStatus.map((row) => (
                      <div key={row.status} className="p-3 rounded-md bg-fg-grey border border-fg-border">
                        <div className="text-xs font-semibold text-fg-slate">{row.status}</div>
                        <div className="font-heading text-2xl font-black text-fg-navy mt-1">{row.count}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-2 bg-white rounded-lg border border-fg-border overflow-hidden">
                <div className="px-5 py-4 border-b border-fg-border flex items-center justify-between">
                  <h2 className="font-heading text-sm font-black uppercase tracking-wider">Recent Enquiries</h2>
                  <Link href="/enquiries" className="text-xs font-bold uppercase text-fg-orange hover:underline">View All</Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-fg-grey text-xs uppercase text-fg-slate">
                      <tr>
                        <th className="px-4 py-3">Reference</th>
                        <th className="px-4 py-3">Team / Company</th>
                        <th className="px-4 py-3">Sport</th>
                        <th className="px-4 py-3">Qty</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-fg-border">
                      {data.recentEnquiries.length === 0 ? (
                        <tr><td colSpan={5} className="px-4 py-8 text-center text-fg-slate">No enquiries submitted yet.</td></tr>
                      ) : (
                        data.recentEnquiries.map((e) => (
                          <tr key={e.id} className="hover:bg-fg-grey/40">
                            <td className="px-4 py-3 font-bold text-fg-navy">
                              <Link href={`/enquiries?q=${encodeURIComponent(e.reference)}`} className="hover:text-fg-orange">{e.reference}</Link>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-fg-black">{e.companyOrTeamName}</div>
                              <div className="text-xs text-fg-slate">{e.fullName} • {e.country}</div>
                            </td>
                            <td className="px-4 py-3">{e.sport}</td>
                            <td className="px-4 py-3 font-semibold">{e.quantity}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded border ${STATUS_BADGE[e.status] || "bg-fg-grey"}`}>{e.status}</span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-fg-border overflow-hidden">
                <div className="px-5 py-4 border-b border-fg-border flex items-center justify-between">
                  <h2 className="font-heading text-sm font-black uppercase tracking-wider">Recent Customers</h2>
                  <Link href="/customers" className="text-xs font-bold uppercase text-fg-orange hover:underline">View All</Link>
                </div>
                <div className="divide-y divide-fg-border">
                  {data.recentCustomers.length === 0 ? (
                    <p className="p-6 text-center text-sm text-fg-slate">No customer registrations yet.</p>
                  ) : (
                    data.recentCustomers.map((c) => (
                      <div key={c.id} className="p-4 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-fg-black truncate">{c.fullName}</div>
                          <div className="text-xs text-fg-slate truncate">{c.companyOrTeamName || c.email}</div>
                          <div className="text-[11px] text-fg-slate mt-0.5">{c.country || "Country not set"}</div>
                        </div>
                        <span className={`shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded ${c.isRegistered ? "bg-emerald-100 text-emerald-800" : "bg-fg-grey text-fg-slate"}`}>
                          {c.isRegistered ? "Account" : "Guest"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      )}
    </AdminShell>
  );
}

"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Download, LogOut, Palette, Save, XCircle } from "lucide-react";
import { formatCurrency } from "@field-gear/shared";
import { apiFetch, apiUrl, resolveMediaUrl } from "@/services/api";

interface PortalPayload {
  customer: {
    _id: string;
    fullName: string;
    email: string;
    phone?: string;
    companyOrTeamName?: string;
    country?: string;
    city?: string;
    address?: string;
    primarySport?: string;
  };
  savedDesigns: {
    _id: string;
    designCode: string;
    title: string;
    sportName?: string;
    previewFrontUrl?: string;
    previewBackUrl?: string;
    status: string;
    createdAt: string;
  }[];
  enquiries: {
    _id: string;
    reference: string;
    companyOrTeamName: string;
    sport: string;
    productName?: string;
    quantity: number;
    status: string;
    createdAt: string;
  }[];
  quotations: {
    _id: string;
    quotationReference: string;
    totalAmount: number;
    currency: string;
    validityDate: string;
    status: string;
    createdAt: string;
  }[];
}

function AccountPortalContent() {
  const searchParams = useSearchParams();
  const resetToken = searchParams.get("resetToken") || "";

  const [mode, setMode] = useState<"login" | "register" | "reset">(
    resetToken ? "reset" : "login"
  );
  const [portal, setPortal] = useState<PortalPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"enquiries" | "designs" | "quotations" | "profile">("enquiries");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyOrTeamName, setCompanyOrTeamName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("England");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    companyOrTeamName: "",
    country: "",
    city: "",
    address: "",
    primarySport: "",
  });

  const loadPortal = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/customer/portal");
      if (res.ok) {
        const json: PortalPayload = await res.json();
        setPortal(json);
        setProfileForm({
          fullName: json.customer.fullName || "",
          phone: json.customer.phone || "",
          companyOrTeamName: json.customer.companyOrTeamName || "",
          country: json.customer.country || "",
          city: json.customer.city || "",
          address: json.customer.address || "",
          primarySport: json.customer.primarySport || "",
        });
      } else {
        setPortal(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortal();
    const onSignOut = () => setPortal(null);
    window.addEventListener("fg-customer-signout", onSignOut);
    return () => window.removeEventListener("fg-customer-signout", onSignOut);
  }, [loadPortal]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await apiFetch("/api/customer/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Sign in failed.");
      return;
    }
    if (typeof window !== "undefined") {
      if (json.token) {
        window.localStorage.setItem("fg_customer_token", json.token);
      }
      window.dispatchEvent(new Event("fg-customer-auth-changed"));
    }
    await loadPortal();
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await apiFetch("/api/customer/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password, phone, companyOrTeamName, country }),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error || "Registration failed.");
      return;
    }
    if (json.token && typeof window !== "undefined") {
      window.localStorage.setItem("fg_customer_token", json.token);
      window.dispatchEvent(new Event("fg-customer-auth-changed"));
    }
    await loadPortal();
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const payload = resetToken
      ? { action: "confirm", token: resetToken, newPassword }
      : { action: "request", email };
    const res = await apiFetch("/api/customer/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) setError(json.error || "Reset failed.");
    else setMessage(json.message);
  }

  async function handleLogout() {
    await apiFetch("/api/customer/auth/logout", { method: "POST" });
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("fg_customer_token");
      window.dispatchEvent(new Event("fg-customer-auth-changed"));
    }
    setPortal(null);
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await apiFetch("/api/customer/portal", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      setMessage("Profile updated successfully.");
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("fg-customer-auth-changed"));
      }
      await loadPortal();
    }
  }

  async function decideQuotation(quotationId: string, decision: "Approved" | "Rejected") {
    const res = await apiFetch("/api/customer/portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quotationId, decision }),
    });
    if (res.ok) {
      setMessage(`Quotation marked ${decision}.`);
      await loadPortal();
    }
  }

  if (loading) {
    return <div className="fg-container py-16 text-center text-fg-slate">Loading your account...</div>;
  }

  if (!portal) {
    return (
      <div className="fg-container py-12 lg:py-16">
        <div className="max-w-md mx-auto bg-white rounded-lg border border-fg-border p-8 shadow-sm space-y-5">
          <div className="flex border-b border-fg-border text-xs font-bold uppercase">
            <button onClick={() => { setMode("login"); setError(""); }} className={`flex-1 pb-3 border-b-2 ${mode === "login" ? "border-fg-orange text-fg-orange" : "border-transparent text-fg-slate"}`}>
              Sign In
            </button>
            <button onClick={() => { setMode("register"); setError(""); }} className={`flex-1 pb-3 border-b-2 ${mode === "register" ? "border-fg-orange text-fg-orange" : "border-transparent text-fg-slate"}`}>
              Create Account
            </button>
          </div>

          {error && <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}
          {message && <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{message}</div>}

          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Password</label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              </div>
              <button type="submit" className="w-full fg-btn-primary py-3 text-xs">Sign In to Portal</button>
              <button type="button" onClick={() => setMode("reset")} className="w-full text-center text-xs text-fg-orange font-semibold hover:underline">Forgot password?</button>
            </form>
          )}

          {mode === "register" && (
            <form onSubmit={handleRegister} className="space-y-3">
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name *" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              <input value={companyOrTeamName} onChange={(e) => setCompanyOrTeamName(e.target.value)} placeholder="Club / School / Company Name" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address *" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone Number" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Country" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8 chars) *" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              <button type="submit" className="w-full fg-btn-primary py-3 text-xs">Create Account</button>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={handleReset} className="space-y-4">
              {!resetToken ? (
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your account email" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              ) : (
                <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password (min 8 chars)" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
              )}
              <button type="submit" className="w-full fg-btn-primary py-3 text-xs">{resetToken ? "Set New Password" : "Send Reset Link"}</button>
              <button type="button" onClick={() => setMode("login")} className="w-full text-center text-xs text-fg-slate hover:underline">Back to Sign In</button>
            </form>
          )}

          <div className="pt-4 border-t border-fg-border text-center text-xs text-fg-slate">
            Note: Customer accounts are optional.{" "}
            <Link href="/enquiry" className="text-fg-orange font-bold underline">Guests can submit enquiries directly.</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fg-container py-10 lg:py-14 space-y-6">
      <div className="bg-fg-navy text-white rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase text-fg-orange">Club &amp; Team Portal</div>
          <h2 className="font-heading text-2xl font-black uppercase mt-1">Welcome, {portal.customer.fullName}</h2>
          <p className="text-xs text-white/75">{portal.customer.companyOrTeamName || portal.customer.email}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/design-your-kit" className="fg-btn-primary px-4 py-2 text-xs"><Palette className="w-3.5 h-3.5" />New Kit Design</Link>
          <button onClick={handleLogout} className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-white/25 text-xs font-bold uppercase hover:bg-white/10">
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {message && <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{message}</div>}

      <div className="flex flex-wrap gap-2 border-b border-fg-border pb-3">
        {(
          [
            { id: "enquiries", label: `Enquiries (${portal.enquiries.length})` },
            { id: "quotations", label: `Quotations (${portal.quotations.length})` },
            { id: "designs", label: `Saved Designs (${portal.savedDesigns.length})` },
            { id: "profile", label: "Club / Team Profile" },
          ] as const
        ).map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded-md text-xs font-bold uppercase ${tab === t.id ? "bg-fg-black text-white" : "bg-fg-grey text-fg-black hover:bg-fg-border"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "enquiries" && (
        <div className="space-y-3">
          {portal.enquiries.length === 0 ? (
            <div className="p-8 bg-fg-grey rounded-lg border border-fg-border text-center text-sm text-fg-slate">
              No enquiries yet. <Link href="/enquiry" className="text-fg-orange font-bold underline">Submit your first team enquiry</Link>.
            </div>
          ) : (
            portal.enquiries.map((e) => (
              <div key={e._id} className="p-4 bg-white rounded-lg border border-fg-border flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-fg-navy">{e.reference}</div>
                  <div className="text-sm font-semibold">{e.companyOrTeamName} — {e.productName || e.sport} ({e.quantity} units)</div>
                  <div className="text-xs text-fg-slate">Submitted {new Date(e.createdAt).toLocaleDateString("en-GB")}</div>
                </div>
                <span className="px-3 py-1 rounded bg-fg-grey border border-fg-border text-xs font-bold uppercase">{e.status}</span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "quotations" && (
        <div className="space-y-3">
          {portal.quotations.length === 0 ? (
            <div className="p-8 bg-fg-grey rounded-lg border border-fg-border text-center text-sm text-fg-slate">No formal quotations sent yet.</div>
          ) : (
            portal.quotations.map((q) => (
              <div key={q._id} className="p-4 bg-white rounded-lg border border-fg-border flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-fg-navy">{q.quotationReference}</div>
                  <div className="font-heading text-xl font-black text-fg-black">{formatCurrency(q.totalAmount, q.currency)}</div>
                  <div className="text-xs text-fg-slate">Valid until {new Date(q.validityDate).toLocaleDateString("en-GB")} • Status: <strong>{q.status}</strong></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={apiUrl(`/api/customer/quotations/${q._id}/pdf`)} className="fg-btn-secondary px-3 py-2 text-xs">
                    <Download className="w-3.5 h-3.5" />
                    Download PDF
                  </a>
                  {q.status === "Sent" && (
                    <>
                      <button onClick={() => decideQuotation(q._id, "Approved")} className="inline-flex items-center gap-1 px-3 py-2 rounded bg-emerald-600 text-white text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve Quote
                      </button>
                      <button onClick={() => decideQuotation(q._id, "Rejected")} className="inline-flex items-center gap-1 px-3 py-2 rounded border border-red-300 text-red-600 text-xs font-bold">
                        <XCircle className="w-3.5 h-3.5" />
                        Decline
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "designs" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {portal.savedDesigns.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3 p-8 bg-fg-grey rounded-lg border border-fg-border text-center text-sm text-fg-slate">No saved kit designs yet.</div>
          ) : (
            portal.savedDesigns.map((d) => (
              <div key={d._id} className="bg-white rounded-lg border border-fg-border p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2 bg-fg-grey p-2 rounded">
                  {d.previewFrontUrl && <img src={resolveMediaUrl(d.previewFrontUrl)} alt="Front" className="h-32 mx-auto object-contain" />}
                  {d.previewBackUrl && <img src={resolveMediaUrl(d.previewBackUrl)} alt="Back" className="h-32 mx-auto object-contain" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-fg-orange">{d.designCode}</div>
                  <div className="font-bold text-sm">{d.title}</div>
                </div>
                <Link href={`/enquiry?designId=${encodeURIComponent(d._id)}`} className="fg-btn-primary w-full py-2 text-xs">
                  Request Quote for Design
                </Link>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "profile" && (
        <form onSubmit={saveProfile} className="bg-white rounded-lg border border-fg-border p-6 max-w-2xl space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Full Name</label>
              <input value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Company / Club Name</label>
              <input value={profileForm.companyOrTeamName} onChange={(e) => setProfileForm({ ...profileForm, companyOrTeamName: e.target.value })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Phone</label>
              <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Country</label>
              <input value={profileForm.country} onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
            </div>
          </div>
          <button type="submit" className="fg-btn-primary px-6 py-2.5 text-xs"><Save className="w-4 h-4" />Save Profile</button>
        </form>
      )}
    </div>
  );
}

export default function CustomerAccountClient() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
      <AccountPortalContent />
    </Suspense>
  );
}

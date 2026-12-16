"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FieldGearLogo } from "@/components/BrandMark";
import { adminFetch } from "@/services/api";

function AdminResetContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const payload = token
        ? { action: "confirm", token, newPassword }
        : { action: "request", email };
      const res = await adminFetch("/api/admin/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Request failed.");
      else setMessage(data.message || "Success.");
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-fg-black flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg p-8 border border-fg-border">
        <div className="flex flex-col items-center text-center mb-6">
          <FieldGearLogo variant="dark" />
          <h1 className="font-heading text-xl font-black uppercase mt-4">
            {token ? "Set New Admin Password" : "Reset Admin Password"}
          </h1>
        </div>
        {message && <div className="mb-4 p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{message}</div>}
        {error && <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!token ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">Admin Account Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm" placeholder="admin@fieldgearsports.com" />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">New Password (min 8 chars)</label>
              <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded-md text-sm" />
            </div>
          )}
          <button type="submit" disabled={loading} className="w-full fg-btn-primary py-3 text-sm">
            {loading ? "Processing..." : token ? "Update Password" : "Send Reset Link"}
          </button>
        </form>
        <div className="mt-5 text-center text-xs">
          <Link href="/login" className="text-fg-orange font-semibold hover:underline">Back to Admin Sign In</Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-fg-black" />}>
      <AdminResetContent />
    </Suspense>
  );
}

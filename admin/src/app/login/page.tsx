"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, ShieldAlert } from "lucide-react";
import { FieldGearLogo } from "@/components/BrandMark";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const storefrontUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      if (data.token && typeof window !== "undefined") {
        window.localStorage.setItem("fg_admin_token", data.token);
      }
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError("Network error while signing in to backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-fg-black flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg border border-fg-border p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <FieldGearLogo variant="dark" showTagline />
          <h1 className="font-heading text-xl font-black uppercase tracking-wider mt-5 text-fg-black">
            Admin Portal Sign In
          </h1>
          <p className="text-sm text-fg-slate mt-1">
            Restricted access for Field Gear management and sales team.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-fg-black mb-1.5">Admin Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-fg-slate absolute left-3 top-3" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@fieldgearsports.com" className="w-full pl-10 pr-3 py-2.5 border border-fg-border rounded-md text-sm focus:outline-none focus:border-fg-black" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-fg-black mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-fg-slate absolute left-3 top-3" />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" className="w-full pl-10 pr-3 py-2.5 border border-fg-border rounded-md text-sm focus:outline-none focus:border-fg-black" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full fg-btn-primary py-3 text-sm disabled:opacity-60">
            {loading ? "Signing In..." : "Sign In to Admin"}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-fg-border flex items-center justify-between text-xs">
          <Link href="/reset-password" className="text-fg-orange font-semibold hover:underline">Forgot password?</Link>
          <a href={storefrontUrl} className="text-fg-slate hover:text-fg-black">Open Storefront</a>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-fg-black" />}>
      <AdminLoginForm />
    </Suspense>
  );
}

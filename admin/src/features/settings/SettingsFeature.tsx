"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, Save, UserPlus } from "lucide-react";
import { AdminShell } from "@/layouts/AdminShell";
import { adminFetch } from "@/services/api";

interface SettingsDoc {
  brandName: string;
  tagline: string;
  footerDescription: string;
  websiteUrl: string;
  worldwideShippingBadgeText: string;
  contact: {
    phone: string;
    email: string;
    officeAddress: string;
    factoryAddress: string;
    ukContactNote: string;
    southAfricaContactNote: string;
    whatsappNumber: string;
    whatsappDefaultMessage: string;
    mapsQueryAddress: string;
  };
  socialLinks: Record<string, string>;
  businessInfo: {
    legalName: string;
    vatOrTaxId: string;
    defaultCurrency: string;
    quoteTermsDefault: string;
    quoteFooterNote: string;
  };
}

interface AdminUserRow {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

export function SettingsFeature() {
  const [settings, setSettings] = useState<SettingsDoc | null>(null);
  const [subscribersCount, setSubscribersCount] = useState(0);
  const [admins, setAdmins] = useState<AdminUserRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPass, setNewAdminPass] = useState("");
  const [newAdminRole, setNewAdminRole] = useState("admin");

  useEffect(() => {
    adminFetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings(d.settings);
        setSubscribersCount(d.subscribersCount || 0);
      });

    adminFetch("/api/admin/users")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setAdmins(d.items || []));
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMsg("");
    try {
      const res = await adminFetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) setMsg("Site settings saved successfully.");
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");
    const res = await adminFetch("/api/admin/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "change", currentPassword, newPassword }),
    });
    const json = await res.json();
    setPwMsg(json.message || json.error || "Updated.");
    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
    }
  }

  async function createAdmin(e: React.FormEvent) {
    e.preventDefault();
    const res = await adminFetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newAdminName, email: newAdminEmail, password: newAdminPass, role: newAdminRole }),
    });
    if (res.ok) {
      setNewAdminName("");
      setNewAdminEmail("");
      setNewAdminPass("");
      const uRes = await adminFetch("/api/admin/users");
      const uJson = await uRes.json();
      setAdmins(uJson.items || []);
    }
  }

  return (
    <AdminShell
      title="Site Settings & Security"
      subtitle={`Manage contact details, floating WhatsApp number, business quotation info, social links and admin staff. (${subscribersCount} newsletter subscribers)`}
    >
      <div className="space-y-6">
        {settings && (
          <form onSubmit={saveSettings} className="bg-white rounded-lg border border-fg-border p-6 space-y-6">
            {msg && <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{msg}</div>}
            <div>
              <h2 className="font-heading text-base font-black uppercase mb-3">Contact &amp; Regional Desks (Shown in Footer &amp; Contact Page)</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="block text-xs font-bold uppercase mb-1">Business Phone</label><input value={settings.contact.phone} onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, phone: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">Business Email</label><input value={settings.contact.email} onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, email: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">Office Address</label><input value={settings.contact.officeAddress} onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, officeAddress: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">Factory Address</label><input value={settings.contact.factoryAddress} onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, factoryAddress: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">WhatsApp Number</label><input value={settings.contact.whatsappNumber} onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, whatsappNumber: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">Google Maps Verified Query Address</label><input value={settings.contact.mapsQueryAddress} onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, mapsQueryAddress: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">England / UK Desk Note</label><input value={settings.contact.ukContactNote} onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, ukContactNote: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">South Africa Desk Note</label><input value={settings.contact.southAfricaContactNote} onChange={(e) => setSettings({ ...settings, contact: { ...settings.contact, southAfricaContactNote: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
              </div>
            </div>

            <div className="border-t border-fg-border pt-5">
              <h2 className="font-heading text-base font-black uppercase mb-3">Quotation Business Identity &amp; Social URLs</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div><label className="block text-xs font-bold uppercase mb-1">Legal Business Name</label><input value={settings.businessInfo.legalName} onChange={(e) => setSettings({ ...settings, businessInfo: { ...settings.businessInfo, legalName: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">VAT / Tax Registration</label><input value={settings.businessInfo.vatOrTaxId} onChange={(e) => setSettings({ ...settings, businessInfo: { ...settings.businessInfo, vatOrTaxId: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">Instagram URL</label><input value={settings.socialLinks.instagram || ""} onChange={(e) => setSettings({ ...settings, socialLinks: { ...settings.socialLinks, instagram: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">LinkedIn URL</label><input value={settings.socialLinks.linkedin || ""} onChange={(e) => setSettings({ ...settings, socialLinks: { ...settings.socialLinks, linkedin: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">YouTube URL</label><input value={settings.socialLinks.youtube || ""} onChange={(e) => setSettings({ ...settings, socialLinks: { ...settings.socialLinks, youtube: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
                <div><label className="block text-xs font-bold uppercase mb-1">Facebook URL</label><input value={settings.socialLinks.facebook || ""} onChange={(e) => setSettings({ ...settings, socialLinks: { ...settings.socialLinks, facebook: e.target.value } })} className="w-full px-3 py-2 border border-fg-border rounded text-sm" /></div>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="fg-btn-primary px-6 py-2.5 text-xs"><Save className="w-4 h-4" />{saving ? "Saving..." : "Save Site Settings"}</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={changePassword} className="bg-white rounded-lg border border-fg-border p-6 space-y-4">
            <h2 className="font-heading text-base font-black uppercase flex items-center gap-2"><KeyRound className="w-4 h-4 text-fg-orange" />Change Your Admin Password</h2>
            {pwMsg && <div className="p-2.5 rounded bg-fg-grey text-xs font-semibold">{pwMsg}</div>}
            <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current Password" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
            <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New Password (min 8 characters)" className="w-full px-3 py-2 border border-fg-border rounded text-sm" />
            <button type="submit" className="fg-btn-secondary px-4 py-2 text-xs">Update Password</button>
          </form>

          <div className="bg-white rounded-lg border border-fg-border p-6 space-y-4">
            <h2 className="font-heading text-base font-black uppercase flex items-center gap-2"><UserPlus className="w-4 h-4 text-fg-orange" />Admin Team &amp; Role Access</h2>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {admins.map((a) => (
                <div key={a._id} className="flex items-center justify-between p-2 rounded bg-fg-grey text-xs">
                  <div><div className="font-bold">{a.name}</div><div className="text-fg-slate">{a.email}</div></div>
                  <span className="px-2 py-0.5 rounded bg-fg-black text-white font-bold uppercase">{a.role}</span>
                </div>
              ))}
            </div>
            <form onSubmit={createAdmin} className="grid grid-cols-2 gap-2 pt-2 border-t border-fg-border">
              <input required value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} placeholder="Staff Name" className="px-2.5 py-1.5 border border-fg-border rounded text-xs" />
              <input type="email" required value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} placeholder="Staff Email" className="px-2.5 py-1.5 border border-fg-border rounded text-xs" />
              <input type="password" required minLength={8} value={newAdminPass} onChange={(e) => setNewAdminPass(e.target.value)} placeholder="Password" className="px-2.5 py-1.5 border border-fg-border rounded text-xs" />
              <select value={newAdminRole} onChange={(e) => setNewAdminRole(e.target.value)} className="px-2.5 py-1.5 border border-fg-border rounded text-xs bg-white">
                <option value="admin">Admin</option>
                <option value="sales_manager">Sales Manager</option>
                <option value="designer">Designer</option>
                <option value="super_admin">Super Admin</option>
              </select>
              <button type="submit" className="col-span-2 fg-btn-primary py-2 text-xs">Create Staff Account</button>
            </form>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

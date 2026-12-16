"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { apiFetch } from "@/services/api";

interface ContactClientProps {
  contact: {
    phone?: string;
    email?: string;
    officeAddress?: string;
    factoryAddress?: string;
    ukContactNote?: string;
    southAfricaContactNote?: string;
    whatsappNumber?: string;
    mapsQueryAddress?: string;
  };
}

function publicField(val: string | undefined, fallback: string): string {
  if (!val || val.includes("[Client")) return fallback;
  return val;
}

export function ContactClient({ contact }: ContactClientProps) {
  const [fullName, setFullName] = useState("");
  const [companyOrClub, setCompanyOrClub] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("England");
  const [enquiryType, setEnquiryType] = useState("General");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [refCode, setRefCode] = useState("");

  const cleanWa = (contact.whatsappNumber || "").replace(/[^0-9]/g, "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await apiFetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          companyOrClub,
          email,
          phone,
          country,
          enquiryType,
          subject,
          message,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Submission failed.");
      setRefCode(json.reference);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fg-container py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-7 bg-white rounded-[24px] border border-fg-border p-6 sm:p-8 shadow-sm">
        {refCode ? (
          <div className="py-10 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h2 className="font-sans text-2xl font-bold tracking-tight">Message Received</h2>
            <p className="text-sm text-fg-slate">
              Reference: <strong className="text-fg-orange">{refCode}</strong>. Our Field Gear team will respond promptly.
            </p>
            <button
              onClick={() => {
                setRefCode("");
                setSubject("");
                setMessage("");
              }}
              className="fg-btn-secondary px-5 py-2.5 text-xs"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-sans text-2xl font-bold tracking-tight">Send Us a Message</h2>
            {error && <div className="p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Full Name *</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Club / School / Organisation</label>
                <input value={companyOrClub} onChange={(e) => setCompanyOrClub(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Email *</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Phone</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Country</label>
                <input value={country} onChange={(e) => setCountry(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Department / Topic</label>
                <select value={enquiryType} onChange={(e) => setEnquiryType(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded text-sm bg-white">
                  <option value="General">General Teamwear</option>
                  <option value="Education">Education (Schools &amp; Universities)</option>
                  <option value="Corporate">Corporate Uniforms &amp; Gifting</option>
                  <option value="Events & Leagues">Events &amp; League Management</option>
                  <option value="B2B Retail">B2B Retail Solution</option>
                  <option value="Partnerships">Partnerships</option>
                  <option value="CSR">CSR Initiatives</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Subject *</label>
              <input required value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Message *</label>
              <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2.5 border border-fg-border rounded text-sm" />
            </div>
            <button type="submit" disabled={submitting} className="fg-btn-primary px-6 py-3.5 text-xs">
              {submitting ? "Sending..." : "Send Contact Enquiry"}
            </button>
          </form>
        )}
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div className="bg-fg-navy text-white rounded-[24px] p-7 space-y-5">
          <h3 className="font-sans text-xl font-bold text-white">Direct Account Desk</h3>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-fg-orange shrink-0 mt-1" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Phone</div>
                <div>{publicField(contact.phone, "Direct call-back scheduled via message")}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-fg-orange shrink-0 mt-1" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Email</div>
                <div className="break-all">{publicField(contact.email, "Submit via the teamwear enquiry form")}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-fg-orange shrink-0 mt-1" />
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Markets Served</div>
                <div>{publicField(contact.officeAddress, "England, South Africa & Worldwide Teams")}</div>
              </div>
            </div>
            {contact.factoryAddress && !contact.factoryAddress.includes("[Client") && (
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-fg-orange shrink-0 mt-1" />
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">Manufacturing Facility</div>
                  <div>{contact.factoryAddress}</div>
                </div>
              </div>
            )}
          </div>

          {cleanWa && (
            <a href={`https://wa.me/${cleanWa}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#25D366] text-white text-xs font-bold uppercase mt-2">
              <MessageCircle className="w-4 h-4" />
              Message via WhatsApp
            </a>
          )}
        </div>

        <div className="bg-[#F7F7F5] rounded-[20px] border border-fg-border p-6 space-y-2.5 text-xs">
          <div className="font-bold uppercase tracking-wider text-fg-black">Regional Account Desks</div>
          <p className="text-fg-slate leading-relaxed">
            {publicField(contact.ukContactNote, "England & United Kingdom — Clubs, schools, universities & corporate teams.")}
          </p>
          <p className="text-fg-slate leading-relaxed">
            {publicField(contact.southAfricaContactNote, "South Africa — Provincial clubs, schools, leagues & championship apparel.")}
          </p>
        </div>

        {contact.mapsQueryAddress && (
          <div className="rounded-[24px] overflow-hidden border border-fg-border h-60 bg-fg-grey">
            <iframe
              title="Field Gear Location Map"
              width="100%"
              height="100%"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(contact.mapsQueryAddress)}&output=embed`}
            />
          </div>
        )}
      </div>
    </div>
  );
}

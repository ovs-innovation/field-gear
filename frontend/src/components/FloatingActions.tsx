"use client";

import React from "react";
import Link from "next/link";
import { FileText, MessageCircle } from "lucide-react";

export function FloatingActions({
  whatsappNumber,
  whatsappMessage,
}: {
  whatsappNumber?: string;
  whatsappMessage?: string;
}) {
  const cleanDigits = (whatsappNumber || "").replace(/[^0-9]/g, "");
  const waHref = cleanDigits
    ? `https://wa.me/${cleanDigits}?text=${encodeURIComponent(
        whatsappMessage || "Hello Field Gear, I would like to enquire about custom sportswear."
      )}`
    : "/contact";

  return (
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5">
      <Link
        href="/enquiry"
        className="hidden sm:inline-flex items-center gap-2 px-4 py-3 rounded-full bg-fg-black text-white border border-white/20 shadow-xl text-xs font-bold uppercase tracking-wider hover:bg-fg-orange transition-colors"
      >
        <FileText className="w-4 h-4 text-fg-orange" />
        <span>Request Quote</span>
      </Link>

      {cleanDigits ? (
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
        >
          <MessageCircle className="w-7 h-7 fill-white text-white" />
        </a>
      ) : (
        <Link
          href="/contact"
          aria-label="Contact Field Gear"
          className="w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform"
        >
          <MessageCircle className="w-7 h-7 fill-white text-white" />
        </Link>
      )}
    </div>
  );
}

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StorefrontLayout } from "@/components/StorefrontLayout";

export const dynamic = "force-dynamic";

const SUPPORT_CONTENT: Record<
  string,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  faqs: {
    title: "Frequently Asked Questions",
    subtitle: "Answers on custom kit design, quotations, sizing and dispatch.",
    sections: [
      {
        heading: "How do I place an order on Field Gear?",
        body: "Field Gear is a bespoke custom sportswear and quotation platform. Explore products or create your kit in our 2D Kit Designer, enter your squad sizing roster, and submit an enquiry. Our team reviews your brief and sends a formal quotation.",
      },
      {
        heading: "Is there a minimum order quantity?",
        body: "We support flexible team quantities with no strict minimum order barrier* for standard team orders and top-ups. Speak with your dedicated account manager for exact specifications.",
      },
      {
        heading: "Can I see a mock-up before production?",
        body: "Yes. You can customise colours, patterns, logos and numbers live in the Design Your Kit tool, and our artwork team provides complimentary final pre-production mock-ups.",
      },
    ],
  },
  "shipping-delivery": {
    title: "Shipping and Delivery",
    subtitle: "Worldwide shipping to England, South Africa and international sports markets.",
    sections: [
      {
        heading: "Worldwide Dispatch",
        body: "Field Gear ships custom teamwear globally across the UK, Europe, South Africa and international leagues. Tracked courier options are quoted explicitly on every formal quotation.",
      },
      {
        heading: "24-Hour Express Dispatch*",
        body: "Selected rapid-turnaround kit items dispatch within 24 hours* subject to artwork approval and product availability.",
      },
    ],
  },
  "returns-exchange": {
    title: "Returns and Exchange",
    subtitle: "Policy for bespoke sublimated teamwear and standard equipment.",
    sections: [
      {
        heading: "Bespoke Sublimated Apparel",
        body: "Custom kits printed with club badges, player names and numbers are produced to order following signed digital mock-up approval. Any manufacturing defect or sizing discrepancy versus the approved specification is rectified promptly.",
      },
      {
        heading: "Dedicated Account Resolution",
        body: "Contact your assigned Field Gear account manager or submit a support reference via Contact Us within 7 days of delivery.",
      },
    ],
  },
  "size-guide": {
    title: "Size Guide",
    subtitle: "Standard athletic & club sizing across youth and adult matrices.",
    sections: [
      {
        heading: "Adult & Youth Chest / Length Reference",
        body: "YTH-S (26–28 in chest), YTH-M (29–31 in), YTH-L (32–34 in), XS (34–36 in), S (36–38 in), M (39–41 in), L (42–44 in), XL (45–47 in), 2XL (48–50 in), 3XL (51–53 in). Use the Team Kit Builder to assign exact sizes per player.",
      },
    ],
  },
  "privacy-policy": {
    title: "Privacy Policy",
    subtitle: "How Field Gear handles customer contact details, logos and enquiry records.",
    sections: [
      {
        heading: "Data We Collect",
        body: "When you submit a custom kit enquiry or save a design, we collect only the contact details, club/team roster data and artwork files required to prepare your bespoke quotation and manufacture your garments.",
      },
      {
        heading: "Artwork & Security",
        body: "Uploaded logos and team rosters are stored securely and used exclusively for preparing your teamwear order.",
      },
    ],
  },
  "terms-conditions": {
    title: "Terms and Conditions",
    subtitle: "General terms governing Field Gear custom sportswear enquiries and quotations.",
    sections: [
      {
        heading: "Quotation Validity",
        body: "All formal quotations issued by Field Gear include a validity date, itemised specification, shipping estimate and production lead-time terms.",
      },
      {
        heading: "Artwork Ownership",
        body: "Customers confirm they hold permission to reproduce submitted club crests, school emblems and sponsor trademarks.",
      },
    ],
  },
};

export default async function SupportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = SUPPORT_CONTENT[slug];
  if (!page) notFound();

  return (
    <StorefrontLayout>
      <section className="bg-fg-black text-white py-12">
        <div className="fg-container">
          <div className="text-xs font-bold uppercase tracking-widest text-fg-orange mb-1">Field Gear Support</div>
          <h1 className="font-heading text-3xl sm:text-4xl font-black uppercase">{page.title}</h1>
          <p className="text-sm text-white/80 mt-2 max-w-[65ch]">{page.subtitle}</p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="fg-container max-w-3xl space-y-6">
          {page.sections.map((sec) => (
            <div key={sec.heading} className="p-6 rounded-lg bg-fg-grey border border-fg-border space-y-2">
              <h2 className="font-heading text-lg font-black uppercase">{sec.heading}</h2>
              <p className="text-sm text-fg-black leading-relaxed max-w-[65ch]">{sec.body}</p>
            </div>
          ))}
          <div className="pt-4">
            <Link href="/contact" className="fg-btn-primary px-6 py-3 text-xs">
              Need Additional Help? Contact Us
            </Link>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}

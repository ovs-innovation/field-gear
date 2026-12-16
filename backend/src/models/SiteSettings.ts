import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISiteSettings extends Document {
  key: string;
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
  socialLinks: {
    instagram: string;
    facebook: string;
    youtube: string;
    linkedin: string;
    x: string;
    whatsapp: string;
    pinterest: string;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    ogImageUrl: string;
  };
  businessInfo: {
    legalName: string;
    vatOrTaxId: string;
    defaultCurrency: "GBP" | "USD" | "EUR" | "INR" | "ZAR";
    quoteTermsDefault: string;
    quoteFooterNote: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: "default", unique: true },
    brandName: { type: String, default: "FIELD GEAR" },
    tagline: { type: String, default: "Forever Win" },
    footerDescription: {
      type: String,
      default:
        "Custom team kits for every sport. Designed, made and delivered by Fieldgear.",
    },
    websiteUrl: { type: String, default: "WWW.FIELDGEARSPORTS.COM" },
    worldwideShippingBadgeText: { type: String, default: "WORLDWIDE SHIPPING" },
    contact: {
      phone: {
        type: String,
        default: "[Client to provide verified phone number]",
      },
      email: {
        type: String,
        default: "[Client to provide verified contact email]",
      },
      officeAddress: {
        type: String,
        default: "[Client to provide verified office address]",
      },
      factoryAddress: {
        type: String,
        default: "[Client to provide verified factory address]",
      },
      ukContactNote: {
        type: String,
        default:
          "England / UK Market Desk — [Client to provide UK regional phone/email]",
      },
      southAfricaContactNote: {
        type: String,
        default:
          "South Africa Market Desk — [Client to provide SA regional phone/email]",
      },
      whatsappNumber: { type: String, default: "" },
      whatsappDefaultMessage: {
        type: String,
        default:
          "Hello Field Gear, I would like to enquire about custom team kits.",
      },
      mapsQueryAddress: { type: String, default: "" },
    },
    socialLinks: {
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      youtube: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      x: { type: String, default: "" },
      whatsapp: { type: String, default: "" },
      pinterest: { type: String, default: "" },
    },
    seo: {
      defaultTitle: {
        type: String,
        default: "FIELD GEAR | Custom Sportswear, Team Kits & Uniforms",
      },
      defaultDescription: {
        type: String,
        default:
          "Custom teamwear designed around your identity, your colours and your performance. Design your kit online and request a tailored quotation.",
      },
      ogImageUrl: { type: String, default: "" },
    },
    businessInfo: {
      legalName: { type: String, default: "Field Gear Sportswear" },
      vatOrTaxId: {
        type: String,
        default: "[Client to provide VAT/Tax registration]",
      },
      defaultCurrency: {
        type: String,
        enum: ["GBP", "USD", "EUR", "INR", "ZAR"],
        default: "GBP",
      },
      quoteTermsDefault: {
        type: String,
        default:
          "Quotation valid for 14 days. Custom sublimated production starts upon artwork sign-off.",
      },
      quoteFooterNote: {
        type: String,
        default:
          "No online payment required. Please review and approve to proceed with your dedicated account manager.",
      },
    },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);

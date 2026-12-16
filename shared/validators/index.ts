import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().email("Valid email required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const customerRegisterSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
  companyOrTeamName: z.string().optional(),
  country: z.string().optional(),
  primarySport: z.string().optional(),
});

export const customerLoginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  shortDescription: z.string().optional(),
  description: z.string().min(5),
  fabricInfo: z.string().optional(),
  sport: z.string().min(1),
  category: z.string().min(1),
  weDeliverCategory: z.string().optional().nullable(),
  productType: z.string().min(2),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        altText: z.string().optional(),
        viewType: z
          .enum(["front", "back", "side", "detail", "mockup"])
          .default("front"),
        isPrimary: z.boolean().optional(),
      })
    )
    .default([]),
  mockupImages: z
    .array(
      z.object({
        url: z.string().min(1),
        label: z.string().default("Mockup"),
      })
    )
    .default([]),
  availableSizes: z.array(z.string()).default(["S", "M", "L", "XL", "2XL"]),
  availableColors: z
    .array(
      z.object({
        name: z.string().min(1),
        hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      })
    )
    .default([]),
  price: z.coerce.number().min(0).default(0),
  currency: z.enum(["GBP", "USD", "EUR", "INR", "ZAR"]).default("GBP"),
  showPrice: z.boolean().default(false),
  isPublished: z.boolean().default(false),
  enquiryEnabled: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  customisationEnabled: z.boolean().default(true),
  defaultTemplateId: z.string().optional().nullable(),
  sizeGuide: z
    .array(
      z.object({
        size: z.string(),
        chest: z.string().optional(),
        waist: z.string().optional(),
        length: z.string().optional(),
      })
    )
    .default([]),
  leadTimeText: z.string().optional(),
  minimumOrderText: z.string().optional(),
  isDemoData: z.boolean().default(false),
});

export const teamMemberSchema = z.object({
  memberName: z.string().min(1, "Member name is required"),
  playerNumber: z.string().max(10).optional().default(""),
  size: z.string().min(1, "Size is required"),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
});

export const enquirySubmissionSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  companyOrTeamName: z.string().min(2, "Company or team name is required"),
  email: z.string().email("Valid email address is required"),
  phone: z.string().min(5, "Phone number is required"),
  country: z.string().min(2, "Country is required"),
  sport: z.string().min(2, "Sport is required"),
  productId: z.string().optional().nullable(),
  productName: z.string().optional(),
  quantity: z.coerce.number().int().min(1, "Minimum quantity is 1"),
  savedDesignId: z.string().optional().nullable(),
  teamMembers: z.array(teamMemberSchema).optional().default([]),
  uploadedLogos: z
    .array(
      z.object({
        label: z.string(),
        url: z.string(),
        filename: z.string(),
      })
    )
    .optional()
    .default([]),
  additionalRequirements: z.string().max(4000).optional().default(""),
  source: z
    .enum(["storefront", "kit-designer", "team-builder", "product-page"])
    .optional()
    .default("storefront"),
});

export const contactEnquirySchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  companyOrClub: z.string().optional().default(""),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional().default(""),
  country: z.string().optional().default(""),
  enquiryType: z
    .enum([
      "General",
      "Corporate",
      "Education",
      "Events & Leagues",
      "B2B Retail",
      "CSR",
      "Partnerships",
    ])
    .default("General"),
  subject: z.string().min(3, "Subject is required"),
  message: z.string().min(10, "Please provide enquiry details"),
});

export const quotationCreateSchema = z.object({
  enquiryId: z.string().min(1),
  currency: z.enum(["GBP", "USD", "EUR", "INR", "ZAR"]).default("GBP"),
  validityDate: z.string().min(1),
  lineItems: z
    .array(
      z.object({
        productName: z.string().min(1),
        description: z.string().optional().default(""),
        unitPrice: z.coerce.number().min(0),
        quantity: z.coerce.number().int().min(1),
        sizeBreakdown: z.string().optional().default(""),
      })
    )
    .min(1),
  additionalCharges: z
    .array(
      z.object({
        label: z.string().min(1),
        amount: z.coerce.number().min(0),
      })
    )
    .default([]),
  discountAmount: z.coerce.number().min(0).default(0),
  shippingCharge: z.coerce.number().min(0).default(0),
  taxRate: z.coerce.number().min(0).max(100).default(0),
  notes: z.string().optional().default(""),
  terms: z.string().optional().default(""),
});

export const newsletterSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  source: z.string().optional().default("footer"),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

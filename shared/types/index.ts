export type AdminRole = "super_admin" | "admin" | "sales_manager" | "designer";

export type CurrencyCode = "GBP" | "USD" | "EUR" | "INR" | "ZAR";

export type CategoryKind = "we_deliver" | "product_type";

export type GarmentSilhouette =
  | "jersey-vneck"
  | "jersey-crew"
  | "jersey-polo"
  | "jersey-sleeveless"
  | "shorts"
  | "hoodie"
  | "jacket"
  | "tracksuit";

export type EnquiryStatus =
  | "New"
  | "Under Review"
  | "Contacted"
  | "Quotation Sent"
  | "Approved"
  | "Rejected"
  | "Completed";

export type QuotationStatus =
  | "Draft"
  | "Sent"
  | "Approved"
  | "Rejected"
  | "Expired";

export type ContactEnquiryStatus = "New" | "In Progress" | "Resolved";

export interface PublicProductDTO {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  fabricInfo?: string;
  sport: {
    id: string;
    name: string;
    slug: string;
  } | null;
  category: {
    id: string;
    name: string;
    slug: string;
    kind?: string;
  } | null;
  weDeliverCategory?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  productType: string;
  images: {
    url: string;
    altText?: string;
    viewType: string;
    isPrimary?: boolean;
  }[];
  mockupImages: { url: string; label: string }[];
  availableSizes: string[];
  availableColors: { name: string; hex: string }[];
  showPrice: boolean;
  price?: number;
  currency?: string;
  enquiryEnabled: boolean;
  isFeatured: boolean;
  customisationEnabled: boolean;
  defaultTemplateId?: string | null;
  sizeGuide: { size: string; chest?: string; waist?: string; length?: string }[];
  leadTimeText?: string;
  minimumOrderText?: string;
}

export interface PublicVariantDTO {
  id: string;
  sku: string;
  variantName: string;
  colorName: string;
  colorHex: string;
  size: string;
  fabricGrade?: string;
  isAvailable: boolean;
  imageUrl?: string;
  priceOverride?: number;
}

export interface ICanvasLayerSpec {
  id: string;
  kind:
    | "team-logo"
    | "sponsor-logo"
    | "team-name"
    | "player-name"
    | "player-number"
    | "custom-text"
    | "graphic";
  label: string;
  view: "front" | "back" | "side";
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  x: number;
  y: number;
  width?: number;
  height?: number;
  scaleX: number;
  scaleY: number;
  angle: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  zIndex: number;
  imageUrl?: string;
}

export interface NavItemDTO {
  _id: string;
  label: string;
  href: string;
  location: string;
  hasDropdown: boolean;
  dropdownItems: { label: string; href: string; description?: string }[];
  isHighlight: boolean;
}

export interface SiteSettingsDTO {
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
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    ogImageUrl: string;
  };
  businessInfo: {
    legalName: string;
    vatOrTaxId: string;
    defaultCurrency: CurrencyCode;
    quoteTermsDefault: string;
    quoteFooterNote: string;
  };
}

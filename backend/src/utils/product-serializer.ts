import type { PublicProductDTO, PublicVariantDTO } from "@field-gear/shared";

type PopulatedRef = {
  _id?: unknown;
  name?: string;
  slug?: string;
  kind?: string;
};

type RawProductInput = {
  _id: unknown;
  name?: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  fabricInfo?: string;
  sport?: unknown;
  category?: unknown;
  weDeliverCategory?: unknown;
  productType?: string;
  images?: {
    url: string;
    altText?: string;
    viewType: string;
    isPrimary?: boolean;
  }[];
  mockupImages?: { url: string; label: string }[];
  availableSizes?: string[];
  availableColors?: { name: string; hex: string }[];
  price?: number;
  currency?: string;
  showPrice?: boolean;
  isPublished?: boolean;
  enquiryEnabled?: boolean;
  isFeatured?: boolean;
  customisationEnabled?: boolean;
  defaultTemplateId?: unknown;
  sizeGuide?: { size: string; chest?: string; waist?: string; length?: string }[];
  leadTimeText?: string;
  minimumOrderText?: string;
};

type RawVariantInput = {
  _id: unknown;
  sku?: string;
  variantName?: string;
  colorName?: string;
  colorHex?: string;
  size?: string;
  fabricGrade?: string;
  isAvailable?: boolean;
  imageUrl?: string;
  priceOverride?: number;
};

/**
 * Enforces server-side price hiding and strips private fields from public responses.
 * Never returns numeric price values when showPrice is false.
 */
export function serializePublicProduct(
  doc: RawProductInput
): PublicProductDTO | null {
  if (!doc.isPublished) return null;

  const sportRef = doc.sport as PopulatedRef | undefined;
  const catRef = doc.category as PopulatedRef | undefined;
  const weDeliverRef = doc.weDeliverCategory as PopulatedRef | undefined;

  const base: PublicProductDTO = {
    id: String(doc._id),
    name: doc.name ?? "",
    slug: doc.slug ?? "",
    shortDescription: doc.shortDescription,
    description: doc.description ?? "",
    fabricInfo: doc.fabricInfo,
    sport:
      sportRef && sportRef.name
        ? {
            id: String(sportRef._id),
            name: sportRef.name,
            slug: sportRef.slug ?? "",
          }
        : null,
    category:
      catRef && catRef.name
        ? {
            id: String(catRef._id),
            name: catRef.name,
            slug: catRef.slug ?? "",
            kind: catRef.kind,
          }
        : null,
    weDeliverCategory:
      weDeliverRef && weDeliverRef.name
        ? {
            id: String(weDeliverRef._id),
            name: weDeliverRef.name,
            slug: weDeliverRef.slug ?? "",
          }
        : null,
    productType: doc.productType ?? "",
    images: (doc.images ?? []).map((img) => ({
      url: img.url,
      altText: img.altText,
      viewType: img.viewType,
      isPrimary: img.isPrimary,
    })),
    mockupImages: (doc.mockupImages ?? []).map((m) => ({
      url: m.url,
      label: m.label,
    })),
    availableSizes: doc.availableSizes ?? [],
    availableColors: (doc.availableColors ?? []).map((c) => ({
      name: c.name,
      hex: c.hex,
    })),
    showPrice: Boolean(doc.showPrice),
    enquiryEnabled: Boolean(doc.enquiryEnabled),
    isFeatured: Boolean(doc.isFeatured),
    customisationEnabled: Boolean(doc.customisationEnabled),
    defaultTemplateId: doc.defaultTemplateId
      ? String(doc.defaultTemplateId)
      : null,
    sizeGuide: (doc.sizeGuide ?? []).map((row) => ({
      size: row.size,
      chest: row.chest,
      waist: row.waist,
      length: row.length,
    })),
    leadTimeText: doc.leadTimeText,
    minimumOrderText: doc.minimumOrderText,
  };

  if (doc.showPrice === true) {
    base.price = doc.price;
    base.currency = doc.currency ?? "GBP";
  }

  return base;
}

export function serializePublicVariant(
  variant: RawVariantInput,
  allowPrice: boolean
): PublicVariantDTO {
  const dto: PublicVariantDTO = {
    id: String(variant._id),
    sku: variant.sku ?? "",
    variantName: variant.variantName ?? "",
    colorName: variant.colorName ?? "",
    colorHex: variant.colorHex ?? "#0B0B0C",
    size: variant.size ?? "",
    fabricGrade: variant.fabricGrade,
    isAvailable: Boolean(variant.isAvailable),
    imageUrl: variant.imageUrl,
  };

  if (allowPrice && typeof variant.priceOverride === "number") {
    dto.priceOverride = variant.priceOverride;
  }

  return dto;
}

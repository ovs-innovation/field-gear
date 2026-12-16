import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IProductColor {
  name: string;
  hex: string;
}

export interface IProductSizeRow {
  size: string;
  chest?: string;
  waist?: string;
  length?: string;
}

export interface IProductEmbeddedImage {
  url: string;
  altText?: string;
  viewType: "front" | "back" | "side" | "detail" | "mockup";
  isPrimary?: boolean;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  shortDescription?: string;
  description: string;
  fabricInfo?: string;
  sport: Types.ObjectId;
  category: Types.ObjectId;
  weDeliverCategory?: Types.ObjectId;
  productType: string;
  images: IProductEmbeddedImage[];
  mockupImages: { url: string; label: string }[];
  availableSizes: string[];
  availableColors: IProductColor[];
  price: number;
  currency: "GBP" | "USD" | "EUR" | "INR" | "ZAR";
  showPrice: boolean;
  isPublished: boolean;
  enquiryEnabled: boolean;
  isFeatured: boolean;
  customisationEnabled: boolean;
  defaultTemplateId?: Types.ObjectId;
  sizeGuide: IProductSizeRow[];
  leadTimeText?: string;
  minimumOrderText?: string;
  isDemoData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: { type: String, trim: true },
    description: { type: String, required: true, trim: true },
    fabricInfo: { type: String, trim: true },
    sport: { type: Schema.Types.ObjectId, ref: "Sport", required: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    weDeliverCategory: { type: Schema.Types.ObjectId, ref: "Category" },
    productType: { type: String, required: true, trim: true },
    images: [
      {
        url: { type: String, required: true },
        altText: { type: String, default: "" },
        viewType: {
          type: String,
          enum: ["front", "back", "side", "detail", "mockup"],
          default: "front",
        },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    mockupImages: [
      {
        url: { type: String, required: true },
        label: { type: String, default: "Mockup" },
      },
    ],
    availableSizes: [{ type: String, trim: true }],
    availableColors: [
      {
        name: { type: String, required: true, trim: true },
        hex: { type: String, required: true, trim: true },
      },
    ],
    price: { type: Number, default: 0, min: 0 },
    currency: {
      type: String,
      enum: ["GBP", "USD", "EUR", "INR", "ZAR"],
      default: "GBP",
    },
    // Independent visibility controls
    showPrice: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    enquiryEnabled: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    customisationEnabled: { type: Boolean, default: true },
    defaultTemplateId: { type: Schema.Types.ObjectId, ref: "DesignTemplate" },
    sizeGuide: [
      {
        size: { type: String, required: true },
        chest: { type: String },
        waist: { type: String },
        length: { type: String },
      },
    ],
    leadTimeText: { type: String, trim: true },
    minimumOrderText: { type: String, trim: true },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProductSchema.index({ isPublished: 1, isFeatured: -1, createdAt: -1 });
ProductSchema.index({ sport: 1, category: 1, productType: 1 });
ProductSchema.index({
  name: "text",
  shortDescription: "text",
  description: "text",
  productType: "text",
});

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

import mongoose, { Schema, type Document, type Model } from "mongoose";

export type CategoryKind = "we_deliver" | "product_type";

export interface ICategory extends Document {
  name: string;
  slug: string;
  kind: CategoryKind;
  shortTagline?: string;
  description?: string;
  highlights: string[];
  imageUrl?: string;
  bannerImageUrl?: string;
  isActive: boolean;
  sortOrder: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    kind: {
      type: String,
      enum: ["we_deliver", "product_type"],
      default: "we_deliver",
    },
    shortTagline: { type: String, trim: true },
    description: { type: String, trim: true },
    highlights: [{ type: String, trim: true }],
    imageUrl: { type: String, trim: true },
    bannerImageUrl: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    seoTitle: { type: String, trim: true },
    seoDescription: { type: String, trim: true },
  },
  { timestamps: true }
);

CategorySchema.index({ kind: 1, sortOrder: 1 });

export const Category: Model<ICategory> =
  mongoose.models.Category ||
  mongoose.model<ICategory>("Category", CategorySchema);

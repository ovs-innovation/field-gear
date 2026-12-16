import mongoose, { Schema, type Document, type Model } from "mongoose";

export type GalleryCategory =
  | "hero"
  | "league_action"
  | "factory"
  | "team_kitting"
  | "csr"
  | "education";

export interface IGalleryImage extends Document {
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption?: string;
  sport?: string;
  isPlaceholder: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const GalleryImageSchema = new Schema<IGalleryImage>(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        "hero",
        "league_action",
        "factory",
        "team_kitting",
        "csr",
        "education",
      ],
      default: "league_action",
      index: true,
    },
    imageUrl: { type: String, required: true, trim: true },
    caption: { type: String, trim: true },
    sport: { type: String, trim: true },
    isPlaceholder: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

GalleryImageSchema.index({ category: 1, isPublished: 1, sortOrder: 1 });

export const GalleryImage: Model<IGalleryImage> =
  mongoose.models.GalleryImage ||
  mongoose.model<IGalleryImage>("GalleryImage", GalleryImageSchema);

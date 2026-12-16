import mongoose, { Schema, type Document, type Model } from "mongoose";

export type DesignElementType =
  | "pattern"
  | "graphic"
  | "crest"
  | "badge"
  | "font_preset";

export interface IDesignElement extends Document {
  name: string;
  slug: string;
  type: DesignElementType;
  category?: string;
  assetUrl?: string;
  svgCode?: string;
  metadata?: Record<string, unknown>;
  tags: string[];
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const DesignElementSchema = new Schema<IDesignElement>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["pattern", "graphic", "crest", "badge", "font_preset"],
      required: true,
    },
    category: { type: String, trim: true },
    assetUrl: { type: String, trim: true },
    svgCode: { type: String },
    metadata: { type: Schema.Types.Mixed },
    tags: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

DesignElementSchema.index({ type: 1, isActive: 1, sortOrder: 1 });

export const DesignElement: Model<IDesignElement> =
  mongoose.models.DesignElement ||
  mongoose.model<IDesignElement>("DesignElement", DesignElementSchema);

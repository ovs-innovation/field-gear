import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ITechnicalPartner extends Document {
  name: string;
  slug: string;
  materialOrTech: string;
  shortDescription: string;
  fullDescription?: string;
  logoUrl?: string;
  isVerified: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const TechnicalPartnerSchema = new Schema<ITechnicalPartner>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    materialOrTech: { type: String, required: true, trim: true },
    shortDescription: { type: String, required: true, trim: true },
    fullDescription: { type: String, trim: true },
    logoUrl: { type: String, trim: true },
    isVerified: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

TechnicalPartnerSchema.index({ sortOrder: 1 });

export const TechnicalPartner: Model<ITechnicalPartner> =
  mongoose.models.TechnicalPartner ||
  mongoose.model<ITechnicalPartner>("TechnicalPartner", TechnicalPartnerSchema);

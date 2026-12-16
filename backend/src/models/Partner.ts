import mongoose, { Schema, type Document, type Model } from "mongoose";

export type PartnerType =
  | "elite_collaboration"
  | "team_kitting"
  | "league_partner";

export interface IPartner extends Document {
  name: string;
  slug: string;
  type: PartnerType;
  sport?: string;
  logoUrl?: string;
  photoUrl?: string;
  description?: string;
  websiteUrl?: string;
  isVerified: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const PartnerSchema = new Schema<IPartner>(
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
      enum: ["elite_collaboration", "team_kitting", "league_partner"],
      default: "elite_collaboration",
    },
    sport: { type: String, trim: true },
    logoUrl: { type: String, trim: true },
    photoUrl: { type: String, trim: true },
    description: { type: String, trim: true },
    websiteUrl: { type: String, trim: true },
    isVerified: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

PartnerSchema.index({ type: 1, sortOrder: 1 });

export const Partner: Model<IPartner> =
  mongoose.models.Partner || mongoose.model<IPartner>("Partner", PartnerSchema);

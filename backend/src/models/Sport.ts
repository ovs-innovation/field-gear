import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ISport extends Document {
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  iconName?: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const SportSchema = new Schema<ISport>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    iconName: { type: String, trim: true },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

SportSchema.index({ sortOrder: 1, name: 1 });

export const Sport: Model<ISport> =
  mongoose.models.Sport || mongoose.model<ISport>("Sport", SportSchema);

import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IMediaAsset extends Document {
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  provider: "cloudinary" | "local";
  publicId?: string;
  folder: string;
  uploadedByRole: "admin" | "customer" | "guest";
  createdAt: Date;
  updatedAt: Date;
}

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    filename: { type: String, required: true, unique: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    url: { type: String, required: true },
    provider: {
      type: String,
      enum: ["cloudinary", "local"],
      default: "local",
    },
    publicId: { type: String },
    folder: { type: String, default: "general" },
    uploadedByRole: {
      type: String,
      enum: ["admin", "customer", "guest"],
      default: "guest",
    },
  },
  { timestamps: true }
);

MediaAssetSchema.index({ folder: 1, createdAt: -1 });

export const MediaAsset: Model<IMediaAsset> =
  mongoose.models.MediaAsset ||
  mongoose.model<IMediaAsset>("MediaAsset", MediaAssetSchema);

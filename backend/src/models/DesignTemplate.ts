import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type GarmentSilhouette =
  | "jersey-vneck"
  | "jersey-crew"
  | "jersey-polo"
  | "jersey-sleeveless"
  | "shorts"
  | "hoodie"
  | "jacket"
  | "tracksuit";

export interface IDesignTemplate extends Document {
  name: string;
  slug: string;
  sport?: Types.ObjectId;
  productType: string;
  garmentSilhouette: GarmentSilhouette;
  supportedViews: ("front" | "back" | "side")[];
  zones: {
    id: "body" | "sleeves" | "collar" | "trim" | "accent";
    label: string;
    defaultColor: string;
  }[];
  availablePatterns: string[];
  defaultColors: {
    body: string;
    sleeves: string;
    collar: string;
    trim: string;
    accent: string;
  };
  defaultPattern: {
    id: string;
    color: string;
    opacity: number;
  };
  renderSpecVersion: string;
  thumbnailUrl?: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const DesignTemplateSchema = new Schema<IDesignTemplate>(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    sport: { type: Schema.Types.ObjectId, ref: "Sport" },
    productType: { type: String, required: true, trim: true },
    garmentSilhouette: {
      type: String,
      enum: [
        "jersey-vneck",
        "jersey-crew",
        "jersey-polo",
        "jersey-sleeveless",
        "shorts",
        "hoodie",
        "jacket",
        "tracksuit",
      ],
      default: "jersey-vneck",
    },
    supportedViews: [
      {
        type: String,
        enum: ["front", "back", "side"],
      },
    ],
    zones: [
      {
        id: {
          type: String,
          enum: ["body", "sleeves", "collar", "trim", "accent"],
          required: true,
        },
        label: { type: String, required: true },
        defaultColor: { type: String, required: true },
      },
    ],
    availablePatterns: [{ type: String }],
    defaultColors: {
      body: { type: String, default: "#0B1F3A" },
      sleeves: { type: String, default: "#FF4B1F" },
      collar: { type: String, default: "#FFFFFF" },
      trim: { type: String, default: "#FFFFFF" },
      accent: { type: String, default: "#FF4B1F" },
    },
    defaultPattern: {
      id: { type: String, default: "solid" },
      color: { type: String, default: "#FF4B1F" },
      opacity: { type: Number, default: 0.35 },
    },
    // Version tag enables seamless upgrade to a future 3D WebGL / UV configurator
    renderSpecVersion: { type: String, default: "2d-svg-v1" },
    thumbnailUrl: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

DesignTemplateSchema.index({ isActive: 1, sortOrder: 1 });

export const DesignTemplate: Model<IDesignTemplate> =
  mongoose.models.DesignTemplate ||
  mongoose.model<IDesignTemplate>("DesignTemplate", DesignTemplateSchema);

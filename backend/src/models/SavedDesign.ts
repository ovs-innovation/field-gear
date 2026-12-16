import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ICanvasLayerSpec {
  id: string;
  kind:
    | "team-logo"
    | "sponsor-logo"
    | "team-name"
    | "player-name"
    | "player-number"
    | "custom-text"
    | "graphic";
  label: string;
  view: "front" | "back" | "side";
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  x: number;
  y: number;
  width?: number;
  height?: number;
  scaleX: number;
  scaleY: number;
  angle: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  zIndex: number;
  imageUrl?: string;
}

export interface ISavedDesign extends Document {
  designCode: string;
  title: string;
  customerId?: Types.ObjectId;
  customerEmail?: string;
  guestSessionId?: string;
  templateId?: Types.ObjectId;
  productId?: Types.ObjectId;
  sportName?: string;
  configuration: {
    renderEngine: "2d-canvas" | "3d-webgl";
    garmentSilhouette: string;
    zones: {
      body: string;
      sleeves: string;
      collar: string;
      trim: string;
      accent: string;
    };
    pattern: {
      id: string;
      name: string;
      color: string;
      opacity: number;
    };
    elements: ICanvasLayerSpec[];
  };
  previewFrontUrl?: string;
  previewBackUrl?: string;
  previewSideUrl?: string;
  uploadedLogos: {
    label: string;
    url: string;
    filename: string;
  }[];
  status: "draft" | "saved" | "attached_to_enquiry";
  createdAt: Date;
  updatedAt: Date;
}

const SavedDesignSchema = new Schema<ISavedDesign>(
  {
    designCode: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", index: true },
    customerEmail: { type: String, lowercase: true, trim: true },
    guestSessionId: { type: String, trim: true },
    templateId: { type: Schema.Types.ObjectId, ref: "DesignTemplate" },
    productId: { type: Schema.Types.ObjectId, ref: "Product" },
    sportName: { type: String, trim: true },
    configuration: {
      renderEngine: {
        type: String,
        enum: ["2d-canvas", "3d-webgl"],
        default: "2d-canvas",
      },
      garmentSilhouette: { type: String, required: true },
      zones: {
        body: { type: String, default: "#0B1F3A" },
        sleeves: { type: String, default: "#FF4B1F" },
        collar: { type: String, default: "#FFFFFF" },
        trim: { type: String, default: "#FFFFFF" },
        accent: { type: String, default: "#FF4B1F" },
      },
      pattern: {
        id: { type: String, default: "solid" },
        name: { type: String, default: "Solid" },
        color: { type: String, default: "#FF4B1F" },
        opacity: { type: Number, default: 0.35 },
      },
      elements: [{ type: Schema.Types.Mixed }],
    },
    previewFrontUrl: { type: String },
    previewBackUrl: { type: String },
    previewSideUrl: { type: String },
    uploadedLogos: [
      {
        label: { type: String },
        url: { type: String },
        filename: { type: String },
      },
    ],
    status: {
      type: String,
      enum: ["draft", "saved", "attached_to_enquiry"],
      default: "saved",
    },
  },
  { timestamps: true }
);

SavedDesignSchema.index({ createdAt: -1 });

export const SavedDesign: Model<ISavedDesign> =
  mongoose.models.SavedDesign ||
  mongoose.model<ISavedDesign>("SavedDesign", SavedDesignSchema);

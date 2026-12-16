import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type EnquiryStatus =
  | "New"
  | "Under Review"
  | "Contacted"
  | "Quotation Sent"
  | "Approved"
  | "Rejected"
  | "Completed";

export interface IEnquiryTeamMemberSnapshot {
  memberName: string;
  playerNumber?: string;
  size: string;
  quantity: number;
}

export interface IEnquiryNote {
  note: string;
  authorName: string;
  createdAt: Date;
}

export interface IEnquiry extends Document {
  reference: string;
  customerId?: Types.ObjectId;
  fullName: string;
  companyOrTeamName: string;
  email: string;
  phone: string;
  country: string;
  sport: string;
  productId?: Types.ObjectId;
  productName?: string;
  quantity: number;
  savedDesignId?: Types.ObjectId;
  designSnapshot?: {
    designCode?: string;
    title?: string;
    garmentSilhouette?: string;
    zones?: Record<string, string>;
    patternName?: string;
    previewFrontUrl?: string;
    previewBackUrl?: string;
  };
  teamId?: Types.ObjectId;
  teamMembers: IEnquiryTeamMemberSnapshot[];
  uploadedLogos: {
    label: string;
    url: string;
    filename: string;
  }[];
  additionalRequirements?: string;
  status: EnquiryStatus;
  internalNotes: IEnquiryNote[];
  assignedAdminId?: Types.ObjectId;
  source: "storefront" | "kit-designer" | "team-builder" | "product-page";
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    reference: { type: String, required: true, unique: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", index: true },
    fullName: { type: String, required: true, trim: true },
    companyOrTeamName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    sport: { type: String, required: true, trim: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product" },
    productName: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    savedDesignId: { type: Schema.Types.ObjectId, ref: "SavedDesign" },
    designSnapshot: { type: Schema.Types.Mixed },
    teamId: { type: Schema.Types.ObjectId, ref: "Team" },
    teamMembers: [
      {
        memberName: { type: String, required: true, trim: true },
        playerNumber: { type: String, trim: true },
        size: { type: String, required: true, trim: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    uploadedLogos: [
      {
        label: { type: String },
        url: { type: String },
        filename: { type: String },
      },
    ],
    additionalRequirements: { type: String, trim: true },
    status: {
      type: String,
      enum: [
        "New",
        "Under Review",
        "Contacted",
        "Quotation Sent",
        "Approved",
        "Rejected",
        "Completed",
      ],
      default: "New",
      index: true,
    },
    internalNotes: [
      {
        note: { type: String, required: true },
        authorName: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    assignedAdminId: { type: Schema.Types.ObjectId, ref: "AdminUser" },
    source: {
      type: String,
      enum: ["storefront", "kit-designer", "team-builder", "product-page"],
      default: "storefront",
    },
  },
  { timestamps: true }
);

EnquirySchema.index({ createdAt: -1 });
EnquirySchema.index({ country: 1, sport: 1, status: 1 });
EnquirySchema.index({
  reference: "text",
  fullName: "text",
  companyOrTeamName: "text",
  email: "text",
});

export const Enquiry: Model<IEnquiry> =
  mongoose.models.Enquiry || mongoose.model<IEnquiry>("Enquiry", EnquirySchema);

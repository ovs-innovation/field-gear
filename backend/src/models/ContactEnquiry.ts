import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ContactEnquiryStatus = "New" | "In Progress" | "Resolved";

export interface IContactEnquiry extends Document {
  reference: string;
  fullName: string;
  companyOrClub?: string;
  email: string;
  phone?: string;
  country?: string;
  enquiryType:
    | "General"
    | "Corporate"
    | "Education"
    | "Events & Leagues"
    | "B2B Retail"
    | "CSR"
    | "Partnerships";
  subject: string;
  message: string;
  status: ContactEnquiryStatus;
  internalNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ContactEnquirySchema = new Schema<IContactEnquiry>(
  {
    reference: { type: String, required: true, unique: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    companyOrClub: { type: String, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    country: { type: String, trim: true },
    enquiryType: {
      type: String,
      enum: [
        "General",
        "Corporate",
        "Education",
        "Events & Leagues",
        "B2B Retail",
        "CSR",
        "Partnerships",
      ],
      default: "General",
    },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["New", "In Progress", "Resolved"],
      default: "New",
      index: true,
    },
    internalNote: { type: String, trim: true },
  },
  { timestamps: true }
);

ContactEnquirySchema.index({ createdAt: -1 });

export const ContactEnquiry: Model<IContactEnquiry> =
  mongoose.models.ContactEnquiry ||
  mongoose.model<IContactEnquiry>("ContactEnquiry", ContactEnquirySchema);

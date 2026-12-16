import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export type QuotationStatus =
  | "Draft"
  | "Sent"
  | "Approved"
  | "Rejected"
  | "Expired";

export interface IQuotationLineItem {
  productName: string;
  description?: string;
  unitPrice: number;
  quantity: number;
  sizeBreakdown?: string;
  lineTotal: number;
}

export interface IQuotation extends Document {
  quotationReference: string;
  enquiryId: Types.ObjectId;
  customerId?: Types.ObjectId;
  customerSnapshot: {
    fullName: string;
    companyOrTeamName: string;
    email: string;
    phone: string;
    country: string;
  };
  lineItems: IQuotationLineItem[];
  additionalCharges: { label: string; amount: number }[];
  discountAmount: number;
  shippingCharge: number;
  taxRate: number;
  taxAmount: number;
  subtotal: number;
  totalAmount: number;
  currency: "GBP" | "USD" | "EUR" | "INR" | "ZAR";
  validityDate: Date;
  notes?: string;
  terms?: string;
  businessInfoSnapshot: {
    legalName: string;
    email: string;
    phone: string;
    address: string;
    vatOrTaxId?: string;
  };
  status: QuotationStatus;
  sentAt?: Date;
  sentToEmail?: string;
  emailDeliveryStatus?: string;
  customerDecisionAt?: Date;
  customerDecisionNote?: string;
  history: {
    action: string;
    detail: string;
    actor: string;
    at: Date;
  }[];
  createdByAdminId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const QuotationSchema = new Schema<IQuotation>(
  {
    quotationReference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    enquiryId: {
      type: Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
      index: true,
    },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", index: true },
    customerSnapshot: {
      fullName: { type: String, required: true },
      companyOrTeamName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, default: "" },
      country: { type: String, default: "" },
    },
    lineItems: [
      {
        productName: { type: String, required: true },
        description: { type: String },
        unitPrice: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
        sizeBreakdown: { type: String },
        lineTotal: { type: Number, required: true, min: 0 },
      },
    ],
    additionalCharges: [
      {
        label: { type: String, required: true },
        amount: { type: Number, required: true, min: 0 },
      },
    ],
    discountAmount: { type: Number, default: 0, min: 0 },
    shippingCharge: { type: Number, default: 0, min: 0 },
    taxRate: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, default: 0, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    currency: {
      type: String,
      enum: ["GBP", "USD", "EUR", "INR", "ZAR"],
      default: "GBP",
    },
    validityDate: { type: Date, required: true },
    notes: { type: String },
    terms: { type: String },
    businessInfoSnapshot: {
      legalName: { type: String, default: "Field Gear Sportswear" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      address: { type: String, default: "" },
      vatOrTaxId: { type: String, default: "" },
    },
    status: {
      type: String,
      enum: ["Draft", "Sent", "Approved", "Rejected", "Expired"],
      default: "Draft",
      index: true,
    },
    sentAt: { type: Date },
    sentToEmail: { type: String },
    emailDeliveryStatus: { type: String },
    customerDecisionAt: { type: Date },
    customerDecisionNote: { type: String },
    history: [
      {
        action: { type: String, required: true },
        detail: { type: String, required: true },
        actor: { type: String, required: true },
        at: { type: Date, default: Date.now },
      },
    ],
    createdByAdminId: { type: Schema.Types.ObjectId, ref: "AdminUser" },
  },
  { timestamps: true }
);

QuotationSchema.index({ createdAt: -1 });

export const Quotation: Model<IQuotation> =
  mongoose.models.Quotation ||
  mongoose.model<IQuotation>("Quotation", QuotationSchema);

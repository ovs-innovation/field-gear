import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICustomer extends Document {
  fullName: string;
  email: string;
  passwordHash?: string;
  isRegistered: boolean;
  phone?: string;
  companyOrTeamName?: string;
  country?: string;
  city?: string;
  address?: string;
  primarySport?: string;
  isActive: boolean;
  lastLoginAt?: Date;
  resetTokenHash?: string;
  resetTokenExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, select: false },
    isRegistered: { type: Boolean, default: false },
    phone: { type: String, trim: true },
    companyOrTeamName: { type: String, trim: true },
    country: { type: String, trim: true },
    city: { type: String, trim: true },
    address: { type: String, trim: true },
    primarySport: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    resetTokenHash: { type: String, select: false },
    resetTokenExpiresAt: { type: Date, select: false },
  },
  { timestamps: true }
);

CustomerSchema.index({ createdAt: -1 });
CustomerSchema.index({ country: 1 });

export const Customer: Model<ICustomer> =
  mongoose.models.Customer ||
  mongoose.model<ICustomer>("Customer", CustomerSchema);

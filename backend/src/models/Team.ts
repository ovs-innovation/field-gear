import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ITeam extends Document {
  name: string;
  clubOrCompany: string;
  sportName: string;
  country: string;
  contactEmail?: string;
  customerId?: Types.ObjectId;
  savedDesignId?: Types.ObjectId;
  totalQuantity: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TeamSchema = new Schema<ITeam>(
  {
    name: { type: String, required: true, trim: true },
    clubOrCompany: { type: String, required: true, trim: true },
    sportName: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    contactEmail: { type: String, lowercase: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", index: true },
    savedDesignId: { type: Schema.Types.ObjectId, ref: "SavedDesign" },
    totalQuantity: { type: Number, default: 0, min: 0 },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

TeamSchema.index({ createdAt: -1 });

export const Team: Model<ITeam> =
  mongoose.models.Team || mongoose.model<ITeam>("Team", TeamSchema);

import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface ITeamMember extends Document {
  teamId: Types.ObjectId;
  enquiryId?: Types.ObjectId;
  memberName: string;
  playerNumber?: string;
  size: string;
  quantity: number;
  notes?: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    teamId: {
      type: Schema.Types.ObjectId,
      ref: "Team",
      required: true,
      index: true,
    },
    enquiryId: { type: Schema.Types.ObjectId, ref: "Enquiry", index: true },
    memberName: { type: String, required: true, trim: true },
    playerNumber: { type: String, trim: true },
    size: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    notes: { type: String, trim: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const TeamMember: Model<ITeamMember> =
  mongoose.models.TeamMember ||
  mongoose.model<ITeamMember>("TeamMember", TeamMemberSchema);

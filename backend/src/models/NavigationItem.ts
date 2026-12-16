import mongoose, { Schema, type Document, type Model } from "mongoose";

export type NavLocation =
  | "header"
  | "footer_explore"
  | "footer_sports"
  | "footer_support";

export interface INavigationItem extends Document {
  label: string;
  href: string;
  location: NavLocation;
  hasDropdown: boolean;
  dropdownItems: {
    label: string;
    href: string;
    description?: string;
  }[];
  isHighlight: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const NavigationItemSchema = new Schema<INavigationItem>(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    location: {
      type: String,
      enum: ["header", "footer_explore", "footer_sports", "footer_support"],
      default: "header",
      index: true,
    },
    hasDropdown: { type: Boolean, default: false },
    dropdownItems: [
      {
        label: { type: String, required: true, trim: true },
        href: { type: String, required: true, trim: true },
        description: { type: String, trim: true },
      },
    ],
    isHighlight: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

NavigationItemSchema.index({ location: 1, sortOrder: 1 });

export const NavigationItem: Model<INavigationItem> =
  mongoose.models.NavigationItem ||
  mongoose.model<INavigationItem>("NavigationItem", NavigationItemSchema);

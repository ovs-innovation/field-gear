import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IProductImage extends Document {
  productId: Types.ObjectId;
  url: string;
  altText?: string;
  viewType: "front" | "back" | "side" | "detail" | "mockup";
  isPrimary: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductImageSchema = new Schema<IProductImage>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    url: { type: String, required: true, trim: true },
    altText: { type: String, trim: true },
    viewType: {
      type: String,
      enum: ["front", "back", "side", "detail", "mockup"],
      default: "front",
    },
    isPrimary: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const ProductImage: Model<IProductImage> =
  mongoose.models.ProductImage ||
  mongoose.model<IProductImage>("ProductImage", ProductImageSchema);

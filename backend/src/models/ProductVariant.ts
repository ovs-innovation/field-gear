import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IProductVariant extends Document {
  productId: Types.ObjectId;
  sku: string;
  variantName: string;
  colorName: string;
  colorHex: string;
  size: string;
  fabricGrade?: string;
  priceOverride?: number;
  isAvailable: boolean;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    sku: { type: String, required: true, unique: true, trim: true },
    variantName: { type: String, required: true, trim: true },
    colorName: { type: String, required: true, trim: true },
    colorHex: { type: String, required: true, trim: true },
    size: { type: String, required: true, trim: true },
    fabricGrade: { type: String, trim: true },
    priceOverride: { type: Number, min: 0 },
    isAvailable: { type: Boolean, default: true },
    imageUrl: { type: String, trim: true },
  },
  { timestamps: true }
);

ProductVariantSchema.index({ productId: 1, size: 1, colorName: 1 });

export const ProductVariant: Model<IProductVariant> =
  mongoose.models.ProductVariant ||
  mongoose.model<IProductVariant>("ProductVariant", ProductVariantSchema);

import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ITestimonial extends Document {
  personName: string;
  roleOrTeam: string;
  sport?: string;
  quote: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  isPlaceholder: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const TestimonialSchema = new Schema<ITestimonial>(
  {
    personName: { type: String, required: true, trim: true },
    roleOrTeam: { type: String, required: true, trim: true },
    sport: { type: String, trim: true },
    quote: { type: String, required: true, trim: true },
    videoUrl: { type: String, trim: true },
    thumbnailUrl: { type: String, trim: true },
    isPlaceholder: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

TestimonialSchema.index({ isPublished: 1, sortOrder: 1 });

export const Testimonial: Model<ITestimonial> =
  mongoose.models.Testimonial ||
  mongoose.model<ITestimonial>("Testimonial", TestimonialSchema);

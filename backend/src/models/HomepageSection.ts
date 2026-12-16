import mongoose, { Schema, type Document, type Model } from "mongoose";

export type HomepageSectionKey =
  | "hero"
  | "explore_sports"
  | "better_than_best"
  | "performance_turf"
  | "elite_collaborations"
  | "technical_partners"
  | "we_deliver"
  | "factory"
  | "comparison"
  | "testimonials"
  | "league_actions"
  | "final_cta";

export interface IHomepageSection extends Document {
  key: HomepageSectionKey;
  title: string;
  subtitle?: string;
  badgeText?: string;
  quoteText?: string;
  ctaPrimaryLabel?: string;
  ctaPrimaryHref?: string;
  ctaSecondaryLabel?: string;
  ctaSecondaryHref?: string;
  imageUrl?: string;
  videoUrl?: string;
  items: Record<string, unknown>[];
  isVisible: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const HomepageSectionSchema = new Schema<IHomepageSection>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      enum: [
        "hero",
        "explore_sports",
        "better_than_best",
        "performance_turf",
        "elite_collaborations",
        "technical_partners",
        "we_deliver",
        "factory",
        "comparison",
        "testimonials",
        "league_actions",
        "final_cta",
      ],
    },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true },
    badgeText: { type: String, trim: true },
    quoteText: { type: String, trim: true },
    ctaPrimaryLabel: { type: String, trim: true },
    ctaPrimaryHref: { type: String, trim: true },
    ctaSecondaryLabel: { type: String, trim: true },
    ctaSecondaryHref: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    videoUrl: { type: String, trim: true },
    items: [{ type: Schema.Types.Mixed }],
    isVisible: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

HomepageSectionSchema.index({ sortOrder: 1 });

export const HomepageSection: Model<IHomepageSection> =
  mongoose.models.HomepageSection ||
  mongoose.model<IHomepageSection>("HomepageSection", HomepageSectionSchema);

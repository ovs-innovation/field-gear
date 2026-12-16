import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { env } from "../config/env";
import { hashPassword } from "./auth.service";
import { buildGarmentMockupSvg } from "@field-gear/shared";
import {
  AdminUser,
  Category,
  ContactEnquiry,
  Counter,
  Customer,
  DesignElement,
  DesignTemplate,
  Enquiry,
  GalleryImage,
  HomepageSection,
  NavigationItem,
  Partner,
  Product,
  ProductImage,
  ProductVariant,
  SiteSettings,
  Sport,
  TechnicalPartner,
  Testimonial,
} from "../models";

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildSectionPlaceholderGraphic(
  title: string,
  subtitle: string,
  accentHex = "#FF4B1F",
  bgHex = "#0B1F3A"
): string {
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const safeSub = subtitle.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return svgToDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bgHex}"/>
          <stop offset="100%" stop-color="#0B0B0C"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#g)"/>
      <polygon points="820,0 1200,0 1200,800 540,800" fill="${accentHex}" fill-opacity="0.14"/>
      <polygon points="940,0 1200,0 1200,800 720,800" fill="${accentHex}" fill-opacity="0.22"/>
      <rect x="80" y="540" width="84" height="6" fill="${accentHex}"/>
      <text x="80" y="610" font-family="Arial,sans-serif" font-weight="900" font-size="48" fill="#FFFFFF" letter-spacing="3">${safeTitle}</text>
      <text x="80" y="655" font-family="Arial,sans-serif" font-weight="600" font-size="22" fill="#D1D5DB" letter-spacing="1">${safeSub}</text>
    </svg>`
  );
}

export async function runSeed() {
  await connectDB();

  const existingAdmin = await AdminUser.findOne({
    email: env.seedAdminEmail.toLowerCase(),
  });
  if (!existingAdmin) {
    await AdminUser.create({
      name: env.seedAdminName,
      email: env.seedAdminEmail.toLowerCase(),
      passwordHash: await hashPassword(env.seedAdminPassword),
      role: "super_admin",
      isActive: true,
    });
  }

  await SiteSettings.findOneAndUpdate(
    { key: "default" },
    {
      $setOnInsert: {
        key: "default",
        brandName: "FIELD GEAR",
        tagline: "Forever Win",
        footerDescription:
          "Custom team kits for every sport. Designed, made and delivered by Fieldgear.",
        websiteUrl: "WWW.FIELDGEARSPORTS.COM",
        worldwideShippingBadgeText: "WORLDWIDE SHIPPING",
        contact: {
          phone: "[Client to provide verified phone number]",
          email: "[Client to provide verified contact email]",
          officeAddress: "[Client to provide verified office address]",
          factoryAddress: "[Client to provide verified factory address]",
          ukContactNote: "England / UK Desk — [Client to provide UK phone/email]",
          southAfricaContactNote:
            "South Africa Desk — [Client to provide SA phone/email]",
          whatsappNumber: "",
          whatsappDefaultMessage:
            "Hello Field Gear, I would like to request a custom kit quotation.",
          mapsQueryAddress: "",
        },
        socialLinks: {
          instagram: "",
          facebook: "",
          youtube: "",
          linkedin: "",
          x: "",
          whatsapp: "",
          pinterest: "",
        },
        seo: {
          defaultTitle: "FIELD GEAR | Custom Sportswear, Team Kits & Uniforms",
          defaultDescription:
            "Custom teamwear designed around your identity, your colours and your performance.",
          ogImageUrl: "",
        },
        businessInfo: {
          legalName: "Field Gear Sportswear",
          vatOrTaxId: "[Client to provide Tax / VAT ID]",
          defaultCurrency: "GBP",
          quoteTermsDefault:
            "Quotation valid for 14 days. Custom sublimated production starts upon artwork sign-off.",
          quoteFooterNote:
            "No online payment required. Review and approve to proceed with your dedicated account manager.",
        },
      },
    },
    { upsert: true, new: true }
  );

  const navCount = await NavigationItem.countDocuments();
  if (navCount === 0) {
    await NavigationItem.insertMany([
      {
        label: "ABOUT US",
        href: "/about",
        location: "header",
        hasDropdown: false,
        dropdownItems: [],
        isHighlight: false,
        isActive: true,
        sortOrder: 1,
      },
      {
        label: "DESIGN YOUR KIT",
        href: "/design-your-kit",
        location: "header",
        hasDropdown: true,
        dropdownItems: [
          {
            label: "Interactive 2D Kit Designer",
            href: "/design-your-kit",
            description: "Customise colours, patterns, logos and numbers",
          },
          {
            label: "Team Kit & Sizing Builder",
            href: "/team-builder",
            description: "Add squad names, jersey numbers and team sizes",
          },
          {
            label: "Browse All Sportswear",
            href: "/products",
            description: "Explore jerseys, training wear and equipment",
          },
        ],
        isHighlight: true,
        isActive: true,
        sortOrder: 2,
      },
      {
        label: "COLLABORATIONS",
        href: "/collaborations",
        location: "header",
        hasDropdown: false,
        dropdownItems: [],
        isHighlight: false,
        isActive: true,
        sortOrder: 3,
      },
      {
        label: "PARTNERS",
        href: "/partners",
        location: "header",
        hasDropdown: true,
        dropdownItems: [
          {
            label: "Technical Fabric Partners",
            href: "/partners#technical",
            description: "Invista, Lycra, 3M, Repreve, Roica, Tencel, YKK",
          },
          {
            label: "Team & League Partners",
            href: "/partners#teams",
            description: "Federations, clubs and pro leagues",
          },
        ],
        isHighlight: false,
        isActive: true,
        sortOrder: 4,
      },
      { label: "EDUCATION", href: "/education", location: "header", hasDropdown: false, dropdownItems: [], isHighlight: false, isActive: true, sortOrder: 5 },
      { label: "CONTACT US", href: "/contact", location: "header", hasDropdown: false, dropdownItems: [], isHighlight: false, isActive: true, sortOrder: 6 },
      { label: "CSR", href: "/csr", location: "header", hasDropdown: false, dropdownItems: [], isHighlight: false, isActive: true, sortOrder: 7 },
      { label: "About us", href: "/about", location: "footer_explore", sortOrder: 1, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Design your kit", href: "/design-your-kit", location: "footer_explore", sortOrder: 2, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Collaborations", href: "/collaborations", location: "footer_explore", sortOrder: 3, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Partners", href: "/partners", location: "footer_explore", sortOrder: 4, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Education", href: "/education", location: "footer_explore", sortOrder: 5, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Contact us", href: "/contact", location: "footer_explore", sortOrder: 6, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Cricket", href: "/products?sport=cricket", location: "footer_sports", sortOrder: 1, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Football", href: "/products?sport=football", location: "footer_sports", sortOrder: 2, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Basketball", href: "/products?sport=basketball", location: "footer_sports", sortOrder: 3, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Athletics", href: "/products?sport=athletics", location: "footer_sports", sortOrder: 4, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Martial arts", href: "/products?sport=martial-arts", location: "footer_sports", sortOrder: 5, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Kabaddi", href: "/products?sport=kabaddi", location: "footer_sports", sortOrder: 6, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Equipments", href: "/categories/sports-equipment", location: "footer_sports", sortOrder: 7, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Uniforms", href: "/categories/corporate-uniform", location: "footer_sports", sortOrder: 8, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "FAQs", href: "/support/faqs", location: "footer_support", sortOrder: 1, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Shipping and delivery", href: "/support/shipping-delivery", location: "footer_support", sortOrder: 2, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Returns and exchange", href: "/support/returns-exchange", location: "footer_support", sortOrder: 3, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Size guide", href: "/support/size-guide", location: "footer_support", sortOrder: 4, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Privacy policy", href: "/support/privacy-policy", location: "footer_support", sortOrder: 5, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
      { label: "Terms and conditions", href: "/support/terms-conditions", location: "footer_support", sortOrder: 6, isActive: true, hasDropdown: false, dropdownItems: [], isHighlight: false },
    ]);
  }

  const sportsList = [
    { name: "Cricket", slug: "cricket", isFeatured: true, sortOrder: 1 },
    { name: "Football", slug: "football", isFeatured: true, sortOrder: 2 },
    { name: "Rugby", slug: "rugby", isFeatured: true, sortOrder: 3 },
    { name: "Basketball", slug: "basketball", isFeatured: true, sortOrder: 4 },
    { name: "Hockey", slug: "hockey", isFeatured: true, sortOrder: 5 },
    { name: "Athletics", slug: "athletics", isFeatured: true, sortOrder: 6 },
    { name: "Kabaddi", slug: "kabaddi", isFeatured: true, sortOrder: 7 },
    { name: "Volleyball", slug: "volleyball", isFeatured: false, sortOrder: 8 },
    { name: "Netball", slug: "netball", isFeatured: false, sortOrder: 9 },
    { name: "Martial Arts", slug: "martial-arts", isFeatured: false, sortOrder: 10 },
    { name: "Running", slug: "running", isFeatured: false, sortOrder: 11 },
    { name: "Multi-Sport & Corporate", slug: "multi-sport", isFeatured: false, sortOrder: 12 },
  ];

  const sportPhotoMap: Record<string, string> = {
    cricket: "/media/sports/cricket.webp",
    football: "/media/sports/football.webp",
    rugby: "/media/sports/rugby.webp",
    basketball: "/media/sports/basketball.webp",
    hockey: "/media/sports/hockey.webp",
    athletics: "/media/sports/athletics.webp",
    kabaddi: "/media/hero/hero-rugby-wide.webp",
    volleyball: "/media/sports/volleyball.webp",
    netball: "/media/gallery/varsity-campus.webp",
    "martial-arts": "/media/sports/martial-arts.webp",
    running: "/media/categories/athletics-kit.webp",
    "multi-sport": "/media/sports/multi-sport.webp",
  };

  const sportMap = new Map<string, mongoose.Types.ObjectId>();
  for (const s of sportsList) {
    const mediaUrl = sportPhotoMap[s.slug] || "/media/sports/football.webp";
    const doc = await Sport.findOneAndUpdate(
      { slug: s.slug },
      {
        $setOnInsert: {
          ...s,
          description: `Custom performance ${s.name.toLowerCase()} kits engineered for match-day endurance and club identity.`,
          imageUrl: mediaUrl,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
    if (!doc.imageUrl || doc.imageUrl.startsWith("data:image/svg+xml") || doc.imageUrl.startsWith("/media/")) {
      await Sport.updateOne({ _id: doc._id }, { $set: { imageUrl: mediaUrl } });
    }
    sportMap.set(s.slug, doc._id as mongoose.Types.ObjectId);
  }

  const weDeliverCategories = [
    { name: "Sports Kit", slug: "sports-kit", shortTagline: "Match jerseys, shorts & full club teamwear across 50+ games", description: "Fully customisable sublimated and cut-and-sew sports kits engineered with technical moisture-wicking fabrics.", highlights: ["100% customisable club crests, sponsors, player names & numbers", "No minimum order quantity* with rapid dispatch capability", "Technical Invista, Lycra & Repreve fabric options"], sortOrder: 1 },
    { name: "Athletics Kit", slug: "athletics-kit", shortTagline: "Featherweight singlets, compression wear & track apparel", description: "Aerodynamic athletics singlets, split shorts, and tracksuits designed for track and field.", highlights: ["Four-way stretch recovery yarns", "Chafe-free flatlock seam construction", "Custom club and school colours"], sortOrder: 2 },
    { name: "Martial Arts", slug: "martial-arts", shortTagline: "Competition uniforms, rash guards & combat training gear", description: "Reinforced combat uniforms, sublimated rash guards and training apparel.", highlights: ["High-tensile stitching", "Custom academy crests", "Breathable anti-microbial panels"], sortOrder: 3 },
    { name: "Sports Equipment", slug: "sports-equipment", shortTagline: "Training cones, kit bags, match balls & turf accessories", description: "Complete your squad setup with custom-branded team kit bags, match balls and pitch-side equipment.", highlights: ["Team-branded duffels", "Training bibs and agility gear", "Consolidated delivery"], sortOrder: 4 },
    { name: "Corporate Gifting", slug: "corporate-gifting", shortTagline: "Co-branded executive merchandise, polos & tournament packs", description: "Bespoke corporate gifting sets, branded tech polos and curated event packs.", highlights: ["Pantone-matched corporate branding", "Custom presentation packaging", "Dedicated account manager"], sortOrder: 5 },
    { name: "Corporate Uniform", slug: "corporate-uniform", shortTagline: "Performance corporate polos, workwear & staff kits", description: "Breathable corporate uniforms and staff kits for hospitality, fitness and corporate leagues.", highlights: ["Easy-care technical cotton blends", "XS to 4XL sizing", "Embroidery, screen-print & sublimation"], sortOrder: 6 },
    { name: "Events / League Management", slug: "events-league-management", shortTagline: "End-to-end tournament kitting for leagues & championships", description: "Multi-team kitting, referee apparel, volunteer uniforms and broadcast branding.", highlights: ["Multi-team colourway production", "Match-official and crew packages", "Proven delivery across 50+ leagues"], sortOrder: 7 },
    { name: "B2B Retail Solution", slug: "b2b-retail-solution", shortTagline: "White-label sportswear manufacturing & retail supply", description: "Scalable private-label sportswear manufacturing and retail-ready replenishment.", highlights: ["Own factory production", "Flexible batch runs", "Custom labels & retail packaging"], sortOrder: 8 },
    { name: "Education", slug: "education", shortTagline: "School, college & university PE kits, house shirts & teamwear", description: "Durable, colour-consistent sportswear for schools, colleges and universities.", highlights: ["Consistent re-order colours", "Youth through adult senior sizing", "Dedicated school specialist"], sortOrder: 9 },
  ];

  const categoryMap = new Map<string, mongoose.Types.ObjectId>();
  for (const c of weDeliverCategories) {
    const catMediaUrl = `/media/categories/${c.slug}.webp`;
    const bannerMediaUrl =
      c.slug === "sports-kit"
        ? "/media/hero/hero-football-wide.webp"
        : c.slug === "events-league-management"
          ? "/media/hero/hero-cricket-wide.webp"
          : catMediaUrl;
    const doc = await Category.findOneAndUpdate(
      { slug: c.slug },
      {
        $setOnInsert: {
          ...c,
          kind: "we_deliver",
          imageUrl: catMediaUrl,
          bannerImageUrl: bannerMediaUrl,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
    if (
      !doc.imageUrl ||
      doc.imageUrl.startsWith("data:image/svg+xml") ||
      !doc.bannerImageUrl ||
      doc.bannerImageUrl.startsWith("data:image/svg+xml")
    ) {
      await Category.updateOne(
        { _id: doc._id },
        { $set: { imageUrl: catMediaUrl, bannerImageUrl: bannerMediaUrl } }
      );
    }
    categoryMap.set(c.slug, doc._id as mongoose.Types.ObjectId);
  }

  const productTypeCategories = ["Jerseys", "T-Shirts", "Polo Shirts", "Shorts", "Trousers", "Tracksuits", "Hoodies", "Sweatshirts", "Jackets", "Training Wear", "Socks", "Headgear", "Accessories", "Sports Equipment"];
  for (let i = 0; i < productTypeCategories.length; i++) {
    const name = productTypeCategories[i];
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const doc = await Category.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name, slug, kind: "product_type", shortTagline: `Custom ${name.toLowerCase()}`, description: `Technical ${name.toLowerCase()} tailored for teams.`, highlights: [], isActive: true, sortOrder: 20 + i } },
      { upsert: true, new: true }
    );
    categoryMap.set(slug, doc._id as mongoose.Types.ObjectId);
  }

  const techPartners = [
    { name: "INVISTA", slug: "invista", materialOrTech: "Performance fibres", shortDescription: "High-tenacity, moisture-wicking athletic yarns engineered for intense match wear.", sortOrder: 1 },
    { name: "LYCRA", slug: "lycra", materialOrTech: "Stretch and recovery", shortDescription: "Precision elastane stretch and shape retention for unrestricted athletic motion.", sortOrder: 2 },
    { name: "3M", slug: "3m", materialOrTech: "Fabric Finishes / Reflective tech", shortDescription: "Reflective visibility elements and stain-release fabric treatments.", sortOrder: 3 },
    { name: "REPREVE", slug: "repreve", materialOrTech: "Recycled fibre", shortDescription: "High-performance recycled polyester yarn supporting lower-impact sportswear.", sortOrder: 4 },
    { name: "ROICA", slug: "roica", materialOrTech: "Stretch yarn (by Asahi Kasei)", shortDescription: "Advanced premium stretch yarn delivering lasting comfort.", sortOrder: 5 },
    { name: "Tencel", slug: "tencel", materialOrTech: "Plant-based fibre", shortDescription: "Botanical lyocell fibre providing cool-touch breathability.", sortOrder: 6 },
    { name: "100% Organic Cotton", slug: "organic-cotton", materialOrTech: "Soft, natural comfort", shortDescription: "Combed organic cotton blends ideal for corporate polos and travel wear.", sortOrder: 7 },
    { name: "YKK", slug: "ykk", materialOrTech: "Zips and fasteners", shortDescription: "Precision-engineered durable zippers and hardware.", sortOrder: 8 },
  ];

  for (const tp of techPartners) {
    const existing = await TechnicalPartner.findOne({ slug: tp.slug });
    if (!existing) {
      await TechnicalPartner.create({
        ...tp,
        fullDescription: tp.shortDescription,
        logoUrl: "",
        isVerified: true,
        isActive: true,
      });
    } else if (existing.logoUrl?.startsWith("data:image/svg+xml")) {
      await TechnicalPartner.updateOne({ _id: existing._id }, { $set: { logoUrl: "" } });
    }
  }

  const eliteCollabs = [
    { name: "Star Sports Pro Kabaddi", sport: "Kabaddi" },
    { name: "Sports Authority of India (SAI)", sport: "Multi-Sport" },
    { name: "Hockey India / Hero HIL", sport: "Hockey" },
    { name: "Khelo India Youth Games 2026", sport: "Multi-Sport" },
    { name: "National Games 2025 Uttarakhand", sport: "Multi-Sport" },
    { name: "2016 Kabaddi World Cup Ahmedabad", sport: "Kabaddi" },
    { name: "ITTF", sport: "Table Tennis" },
  ];

  for (let i = 0; i < eliteCollabs.length; i++) {
    const item = eliteCollabs[i];
    const slug = `collab-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const existing = await Partner.findOne({ slug });
    if (!existing) {
      await Partner.create({
        name: item.name,
        slug,
        type: "elite_collaboration",
        sport: item.sport,
        description: `${item.sport} tournament & championship kitting programme`,
        logoUrl: "",
        isVerified: true,
        isActive: true,
        sortOrder: i + 1,
      });
    } else {
      const updates: Record<string, string> = {};
      if (existing.logoUrl?.startsWith("data:image/svg+xml")) updates.logoUrl = "";
      if (existing.description?.includes("Replace placeholder")) {
        updates.description = `${item.sport} tournament & championship kitting programme`;
      }
      if (Object.keys(updates).length > 0) {
        await Partner.updateOne({ _id: existing._id }, { $set: updates });
      }
    }
  }

  const teamKittingPartners = [
    { name: "Telugu Titans", sport: "Kabaddi" },
    { name: "Indian Oil Surjit Hockey Tournament", sport: "Hockey" },
    { name: "Kenya Kabaddi Association", sport: "Kabaddi" },
    { name: "Dabang Delhi K.C.", sport: "Kabaddi" },
    { name: "Abu Dhabi T10", sport: "Cricket" },
    { name: "Bengaluru Bulls", sport: "Kabaddi" },
    { name: "Bhartiya Corporate Premier T20", sport: "Cricket" },
    { name: "Shirke Infrastructure Cricket", sport: "Cricket" },
    { name: "National Rifle Association of India", sport: "Shooting" },
  ];

  for (let i = 0; i < teamKittingPartners.length; i++) {
    const item = teamKittingPartners[i];
    const slug = `team-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const existing = await Partner.findOne({ slug });
    if (!existing) {
      await Partner.create({
        name: item.name,
        slug,
        type: "team_kitting",
        sport: item.sport,
        description: `Official ${item.sport.toLowerCase()} teamwear partner`,
        logoUrl: "",
        isVerified: true,
        isActive: true,
        sortOrder: i + 1,
      });
    } else {
      const updates: Record<string, string> = {};
      if (existing.logoUrl?.startsWith("data:image/svg+xml")) updates.logoUrl = "";
      if (existing.description?.includes("Replace placeholder")) {
        updates.description = `Official ${item.sport.toLowerCase()} teamwear partner`;
      }
      if (Object.keys(updates).length > 0) {
        await Partner.updateOne({ _id: existing._id }, { $set: updates });
      }
    }
  }

  const templates = [
    { name: "Pro Cricket Match Jersey", slug: "pro-cricket-jersey", sportSlug: "cricket", productType: "Jerseys", garmentSilhouette: "jersey-polo" as const, defaultColors: { body: "#0B1F3A", sleeves: "#FF4B1F", collar: "#FFFFFF", trim: "#FFFFFF", accent: "#FF4B1F" }, sortOrder: 1 },
    { name: "Match Football V-Neck Jersey", slug: "match-football-jersey", sportSlug: "football", productType: "Jerseys", garmentSilhouette: "jersey-vneck" as const, defaultColors: { body: "#C8102E", sleeves: "#0B0B0C", collar: "#FFFFFF", trim: "#FFFFFF", accent: "#FFB81C" }, sortOrder: 2 },
    { name: "Club Rugby Crew Jersey", slug: "club-rugby-jersey", sportSlug: "rugby", productType: "Jerseys", garmentSilhouette: "jersey-crew" as const, defaultColors: { body: "#006B3F", sleeves: "#0B1F3A", collar: "#FFFFFF", trim: "#FFB81C", accent: "#FFFFFF" }, sortOrder: 3 },
    { name: "Pro Basketball / Athletics Singlet", slug: "pro-basketball-singlet", sportSlug: "basketball", productType: "Jerseys", garmentSilhouette: "jersey-sleeveless" as const, defaultColors: { body: "#0B0B0C", sleeves: "#FF4B1F", collar: "#FF4B1F", trim: "#FFFFFF", accent: "#FF4B1F" }, sortOrder: 4 },
    { name: "Team Match Shorts", slug: "team-match-shorts", sportSlug: "football", productType: "Shorts", garmentSilhouette: "shorts" as const, defaultColors: { body: "#0B0B0C", sleeves: "#FF4B1F", collar: "#0B1F3A", trim: "#FFFFFF", accent: "#FF4B1F" }, sortOrder: 5 },
    { name: "Team Track Jacket / Hoodie", slug: "team-track-jacket", sportSlug: "multi-sport", productType: "Jackets", garmentSilhouette: "jacket" as const, defaultColors: { body: "#0B1F3A", sleeves: "#0B0B0C", collar: "#FF4B1F", trim: "#FF4B1F", accent: "#FFFFFF" }, sortOrder: 6 },
  ];

  const templateMap = new Map<string, mongoose.Types.ObjectId>();
  for (const t of templates) {
    const doc = await DesignTemplate.findOneAndUpdate(
      { slug: t.slug },
      {
        $setOnInsert: {
          name: t.name,
          slug: t.slug,
          sport: sportMap.get(t.sportSlug),
          productType: t.productType,
          garmentSilhouette: t.garmentSilhouette,
          supportedViews: ["front", "back", "side"],
          zones: [
            { id: "body", label: "Main Body", defaultColor: t.defaultColors.body },
            { id: "sleeves", label: "Sleeves / Side Panels", defaultColor: t.defaultColors.sleeves },
            { id: "collar", label: "Collar / Waistband", defaultColor: t.defaultColors.collar },
            { id: "trim", label: "Cuffs & Hem Trim", defaultColor: t.defaultColors.trim },
            { id: "accent", label: "Side Gusset Accent", defaultColor: t.defaultColors.accent },
          ],
          availablePatterns: ["solid", "vertical-stripes", "hoops", "chevron", "diagonal-sash", "pinstripes", "hex-mesh", "halftone-fade"],
          defaultColors: t.defaultColors,
          defaultPattern: { id: "solid", color: "#FFFFFF", opacity: 0.25 },
          renderSpecVersion: "2d-svg-v1",
          thumbnailUrl: svgToDataUri(buildGarmentMockupSvg({ silhouette: t.garmentSilhouette, view: "front", bodyColor: t.defaultColors.body, sleeveColor: t.defaultColors.sleeves, collarColor: t.defaultColors.collar, trimColor: t.defaultColors.trim, accentColor: t.defaultColors.accent })),
          isActive: true,
          sortOrder: t.sortOrder,
        },
      },
      { upsert: true, new: true }
    );
    templateMap.set(t.slug, doc._id as mongoose.Types.ObjectId);
  }

  const assetCount = await DesignElement.countDocuments();
  if (assetCount === 0) {
    await DesignElement.insertMany([
      { name: "Field Gear Crest Emblem", slug: "crest-shield-pro", type: "crest", category: "Club Shields", svgCode: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 10 L105 26 V64 C105 90 60 112 60 112 C60 112 15 90 15 64 V26 Z" fill="#0B1F3A" stroke="#FF4B1F" stroke-width="6"/><polygon points="60,34 67,52 86,52 71,63 77,81 60,70 43,81 49,63 34,52 53,52" fill="#FFFFFF"/></svg>`, tags: ["shield", "crest"], isActive: true, sortOrder: 1 },
      { name: "Championship Star Badge", slug: "badge-champion-star", type: "badge", category: "Sleeve Badges", svgCode: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="#FF4B1F" stroke="#FFFFFF" stroke-width="6"/><polygon points="60,26 69,49 94,49 74,64 81,88 60,73 39,88 46,64 26,49 51,49" fill="#FFFFFF"/></svg>`, tags: ["star", "badge"], isActive: true, sortOrder: 2 },
    ]);
  }

  const demoProducts = [
    {
      name: "Cricket Jersey",
      slug: "cricket-jersey",
      shortDescription: "Pro match-day sublimated cricket jersey with breathable mesh side panels and moisture-wicking collar.",
      description: "Engineered for all-day match performance across English county summers and international fixtures.",
      fabricInfo: "165gsm Invista Cool-Dry Micro-Pique + Lycra stretch gussets",
      sport: sportMap.get("cricket")!,
      category: categoryMap.get("jerseys")!,
      weDeliverCategory: categoryMap.get("sports-kit")!,
      productType: "Jerseys",
      images: [
        { url: "/media/products/cricket-jersey-front.webp", altText: "Cricket Jersey Front Studio View", viewType: "front" as const, isPrimary: true },
        { url: "/media/products/cricket-jersey-detail.webp", altText: "Cricket Jersey Collar & Breathable Mesh Detail", viewType: "detail" as const, isPrimary: false },
        { url: "/media/products/cricket-jersey-onfield.webp", altText: "Cricket Jersey On-Field Match Fit", viewType: "mockup" as const, isPrimary: false },
        { url: svgToDataUri(buildGarmentMockupSvg({ silhouette: "jersey-polo", view: "back", bodyColor: "#0B1F3A", sleeveColor: "#FF4B1F", collarColor: "#FFFFFF", label: "PLAYER", number: "18" })), altText: "Cricket Jersey Customisation Back View Spec", viewType: "back" as const, isPrimary: false },
      ],
      availableSizes: ["YTH-S", "YTH-M", "YTH-L", "XS", "S", "M", "L", "XL", "2XL", "3XL"],
      availableColors: [{ name: "Turf Navy / Orange", hex: "#0B1F3A" }, { name: "Match Ivory", hex: "#F2F2F0" }],
      price: 35,
      currency: "GBP" as const,
      showPrice: true,
      isPublished: true,
      enquiryEnabled: true,
      isFeatured: true,
      customisationEnabled: true,
      defaultTemplateId: templateMap.get("pro-cricket-jersey"),
      sizeGuide: [{ size: "S", chest: "36-38 in", waist: "30-32 in", length: "27.5 in" }, { size: "M", chest: "39-41 in", waist: "33-35 in", length: "28.5 in" }],
      leadTimeText: "Rapid dispatch options available",
      minimumOrderText: "No minimum quantity*",
      isDemoData: true,
    },
    {
      name: "Rugby Jersey",
      slug: "rugby-jersey",
      shortDescription: "Heavy-duty reinforced match rugby jersey built with triple-stitched seams.",
      description: "Built for high-impact contact play in clubs, schools and universities across England and South Africa.",
      fabricInfo: "260gsm Heavyweight Invista Poly-Lycra Ripstop Blend",
      sport: sportMap.get("rugby")!,
      category: categoryMap.get("jerseys")!,
      weDeliverCategory: categoryMap.get("sports-kit")!,
      productType: "Jerseys",
      images: [
        { url: "/media/products/rugby-jersey-front.webp", altText: "Rugby Jersey Front Studio View", viewType: "front" as const, isPrimary: true },
        { url: "/media/products/rugby-jersey-detail.webp", altText: "Rugby Jersey Reinforced Collar Placket Detail", viewType: "detail" as const, isPrimary: false },
        { url: "/media/products/rugby-jersey-onfield.webp", altText: "Rugby Jersey On-Field Action View", viewType: "mockup" as const, isPrimary: false },
        { url: svgToDataUri(buildGarmentMockupSvg({ silhouette: "jersey-crew", view: "back", bodyColor: "#006B3F", sleeveColor: "#0B1F3A", collarColor: "#FFFFFF", trimColor: "#FFB81C" })), altText: "Rugby Jersey Customisation Back View Spec", viewType: "back" as const, isPrimary: false },
      ],
      availableSizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"],
      availableColors: [{ name: "Spring Green / Navy", hex: "#006B3F" }],
      price: 48,
      currency: "GBP" as const,
      showPrice: false,
      isPublished: true,
      enquiryEnabled: true,
      isFeatured: true,
      customisationEnabled: true,
      defaultTemplateId: templateMap.get("club-rugby-jersey"),
      sizeGuide: [],
      isDemoData: true,
    },
    {
      name: "Training Jacket",
      slug: "training-jacket",
      shortDescription: "All-weather water-repellent training jacket.",
      description: "Draft seasonal product demonstrating unpublished admin control.",
      fabricInfo: "Weather-resistant outer shell with YKK hardware",
      sport: sportMap.get("football")!,
      category: categoryMap.get("jackets")!,
      weDeliverCategory: categoryMap.get("sports-kit")!,
      productType: "Jackets",
      images: [{ url: "/media/products/varsity-jacket-onfield.webp", altText: "Training Jacket Field Fit", viewType: "front" as const, isPrimary: true }],
      availableSizes: ["S", "M", "L", "XL", "2XL"],
      availableColors: [{ name: "Field Black", hex: "#0B0B0C" }],
      price: 55,
      currency: "GBP" as const,
      showPrice: true,
      isPublished: false,
      enquiryEnabled: true,
      isFeatured: false,
      customisationEnabled: true,
      defaultTemplateId: templateMap.get("team-track-jacket"),
      sizeGuide: [],
      isDemoData: true,
    },
    {
      name: "Sports Equipment Pack",
      slug: "sports-equipment-pack",
      shortDescription: "Essential pitch-side training equipment pack.",
      description: "Published with visible pricing and direct enquiry disabled.",
      fabricInfo: "High-impact polymer & reinforced ripstop carry mesh",
      sport: sportMap.get("multi-sport")!,
      category: categoryMap.get("sports-equipment")!,
      weDeliverCategory: categoryMap.get("sports-equipment")!,
      productType: "Sports Equipment",
      images: [
        { url: "/media/products/sports-equipment-pack.webp", altText: "Sports Equipment Pack", viewType: "front" as const, isPrimary: true },
        { url: "/media/categories/sports-equipment.webp", altText: "Pitch Training Equipment Set", viewType: "detail" as const, isPrimary: false },
      ],
      availableSizes: ["ONE SIZE"],
      availableColors: [{ name: "Signal Orange / Black", hex: "#FF4B1F" }],
      price: 89,
      currency: "GBP" as const,
      showPrice: true,
      isPublished: true,
      enquiryEnabled: false,
      isFeatured: false,
      customisationEnabled: false,
      sizeGuide: [],
      isDemoData: true,
    },
    {
      name: "Team Training Tracksuit Set",
      slug: "team-training-tracksuit",
      shortDescription: "Tapered warm-up tracksuit top and trouser combo with breathable side vents and YKK hardware.",
      description: "Engineered for match travel, pre-game warmups and university sports squads across all weather conditions.",
      fabricInfo: "210gsm Invista Poly-Lycra Technical Ripstop + YKK zips",
      sport: sportMap.get("multi-sport")!,
      category: categoryMap.get("tracksuits")!,
      weDeliverCategory: categoryMap.get("education")!,
      productType: "Tracksuits",
      images: [
        { url: "/media/products/training-tracksuit.webp", altText: "Team Training Tracksuit Fit", viewType: "front" as const, isPrimary: true },
        { url: "/media/manufacturing/textile-weave.webp", altText: "Ripstop Performance Fabric Texture", viewType: "detail" as const, isPrimary: false },
      ],
      availableSizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
      availableColors: [{ name: "Academy Navy / White", hex: "#0B1F3A" }, { name: "Graphite Black / Orange", hex: "#0B0B0C" }],
      price: 62,
      currency: "GBP" as const,
      showPrice: true,
      isPublished: true,
      enquiryEnabled: true,
      isFeatured: true,
      customisationEnabled: true,
      defaultTemplateId: templateMap.get("team-track-jacket"),
      sizeGuide: [{ size: "S", chest: "37-39 in", waist: "29-31 in", length: "28 in" }, { size: "M", chest: "40-42 in", waist: "32-34 in", length: "29 in" }],
      leadTimeText: "Rapid dispatch options available",
      minimumOrderText: "No minimum quantity*",
      isDemoData: true,
    },
    {
      name: "Pro Court Basketball Singlet",
      slug: "pro-court-basketball-kit",
      shortDescription: "Lightweight court basketball jersey with laser-perforated side panels for arena competition.",
      description: "Featherweight quick-dry court jersey customisable with squad numbers, team name and trim accents.",
      fabricInfo: "150gsm Perforated Court Mesh + Four-way stretch armhole tape",
      sport: sportMap.get("basketball")!,
      category: categoryMap.get("jerseys")!,
      weDeliverCategory: categoryMap.get("sports-kit")!,
      productType: "Jerseys",
      images: [
        { url: "/media/products/basketball-singlet-pro.webp", altText: "Pro Court Basketball Singlet", viewType: "front" as const, isPrimary: true },
        { url: "/media/hero/hero-basketball-wide.webp", altText: "Indoor Court Competition View", viewType: "mockup" as const, isPrimary: false },
      ],
      availableSizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
      availableColors: [{ name: "Signal Orange / Black", hex: "#FF4B1F" }, { name: "Obsidian Black", hex: "#0B0B0C" }],
      price: 34,
      currency: "GBP" as const,
      showPrice: true,
      isPublished: true,
      enquiryEnabled: true,
      isFeatured: true,
      customisationEnabled: true,
      defaultTemplateId: templateMap.get("pro-basketball-singlet"),
      sizeGuide: [],
      isDemoData: true,
    },
  ];

  for (const p of demoProducts) {
    const existing = await Product.findOne({ slug: p.slug });
    if (!existing) {
      const created = await Product.create(p);
      for (let i = 0; i < p.images.length; i++) {
        await ProductImage.create({
          productId: created._id,
          url: p.images[i].url,
          altText: p.images[i].altText,
          viewType: p.images[i].viewType,
          isPrimary: Boolean(p.images[i].isPrimary),
          sortOrder: i,
        });
      }
      if (p.availableSizes.length && p.availableColors.length) {
        const primaryColor = p.availableColors[0];
        for (const sz of p.availableSizes.slice(0, 2)) {
          await ProductVariant.create({
            productId: created._id,
            sku: `FG-${p.slug.toUpperCase().slice(0, 8)}-${sz}`,
            variantName: `${p.name} - ${primaryColor.name} / ${sz}`,
            colorName: primaryColor.name,
            colorHex: primaryColor.hex,
            size: sz,
            fabricGrade: "Pro Match Grade",
            priceOverride: p.price,
            isAvailable: true,
          });
        }
      }
    } else if (!existing.images?.[0]?.url || existing.images[0].url.startsWith("data:image/svg+xml")) {
      await Product.updateOne({ _id: existing._id }, { $set: { images: p.images } });
    }
  }

  // Upgrade any remaining pre-seeded SVG placeholder products cleanly without touching admin uploads
  const extraProductPhotoMap: Record<string, { url: string; altText: string; viewType: "front" | "detail" | "mockup" }[]> = {
    "elite-football-match-jersey": [
      { url: "/media/products/football-jersey-onfield.webp", altText: "Elite Football Match Jersey", viewType: "front" },
      { url: "/media/hero/hero-football-wide.webp", altText: "Match Pitch Editorial View", viewType: "mockup" },
    ],
    "velocity-athletics-singlet": [
      { url: "/media/products/athletics-singlet-onfield.webp", altText: "Velocity Athletics Singlet", viewType: "front" },
      { url: "/media/categories/athletics-kit.webp", altText: "Track Sprint Fit", viewType: "mockup" },
    ],
    "pro-team-match-shorts": [
      { url: "/media/products/match-shorts-onfield.webp", altText: "Pro Team Match Shorts", viewType: "front" },
    ],
    "corporate-performance-polo": [
      { url: "/media/products/corporate-polo-editorial.webp", altText: "Corporate Performance Polo", viewType: "front" },
      { url: "/media/categories/corporate-uniform.webp", altText: "Corporate Team Polo Fit", viewType: "mockup" },
    ],
  };
  for (const [slug, imgs] of Object.entries(extraProductPhotoMap)) {
    const doc = await Product.findOne({ slug });
    if (doc) {
      const updates: Record<string, unknown> = { isFeatured: true };
      if (!doc.images?.[0]?.url || doc.images[0].url.startsWith("data:image/svg+xml")) {
        updates.images = imgs.map((i, idx) => ({ ...i, isPrimary: idx === 0 }));
      }
      await Product.updateOne({ _id: doc._id }, { $set: updates });
    }
  }

  const sections = [
    {
      key: "hero" as const,
      title: "YOUR SPORT. YOUR TEAM. YOUR IDENTITY.",
      subtitle: "Custom teamwear designed around your identity, your colours and your performance.",
      badgeText: "WORLDWIDE SHIPPING",
      ctaPrimaryLabel: "DESIGN YOUR KIT",
      ctaPrimaryHref: "/design-your-kit",
      ctaSecondaryLabel: "EXPLORE SPORTSWEAR",
      ctaSecondaryHref: "/products",
      imageUrl: "/media/hero/hero-football-wide.webp",
      items: [
        {
          id: "slide-1",
          sport: "Football & Multi-Sport",
          headline: "YOUR SPORT.\nYOUR TEAM.\nYOUR IDENTITY.",
          caption: "Floodlit matchwear engineered for clubs across England, South Africa & international leagues.",
          imageUrl: "/media/hero/hero-football-wide.webp",
          mobileImageUrl: "/media/hero/hero-mobile-portrait.webp",
        },
        {
          id: "slide-2",
          sport: "Cricket",
          headline: "YOUR SPORT.\nYOUR TEAM.\nYOUR IDENTITY.",
          caption: "Breathable Invista match shirts calibrated for county cricket and twilight T20 tournaments.",
          imageUrl: "/media/hero/hero-cricket-wide.webp",
          mobileImageUrl: "/media/hero/hero-mobile-cricket.webp",
        },
        {
          id: "slide-3",
          sport: "Rugby",
          headline: "YOUR SPORT.\nYOUR TEAM.\nYOUR IDENTITY.",
          caption: "Triple-stitched ripstop contact kits built for relentless turf battles.",
          imageUrl: "/media/hero/hero-rugby-wide.webp",
          mobileImageUrl: "/media/hero/hero-mobile-rugby.webp",
        },
        {
          id: "slide-4",
          sport: "Basketball & Indoor",
          headline: "YOUR SPORT.\nYOUR TEAM.\nYOUR IDENTITY.",
          caption: "Lightweight sublimated arena singlets with full custom squad numbering.",
          imageUrl: "/media/hero/hero-basketball-wide.webp",
          mobileImageUrl: "/media/hero/hero-mobile-basketball.webp",
        },
      ],
      sortOrder: 1,
    },
    {
      key: "better_than_best" as const,
      title: "BETTER THAN YOUR BEST",
      subtitle: "Five core Field Gear commitments across every custom kit order.",
      items: [
        { id: "v1", icon: "truck", title: "ORDER DISPATCH WITHIN 24 HOURS*", note: "Subject to approved standard artwork & stock terms" },
        { id: "v2", icon: "user-check", title: "DEDICATED ACCOUNT MANAGER", note: "Direct named specialist from brief to delivery" },
        { id: "v3", icon: "package", title: "NO MINIMUM QUANTITY*", note: "Order 1 kit or 1,000+ kits as your club grows" },
        { id: "v4", icon: "pen-tool", title: "FREE MOCK-UP DESIGN & 100% CUSTOMISATION", note: "Full bespoke kit mock-ups before production" },
        { id: "v5", icon: "shirt", title: "MADE OF TECHNICAL FABRICS", note: "Invista, Lycra, 3M, Repreve, Roica, Tencel & YKK" },
      ],
      sortOrder: 2,
    },
    {
      key: "performance_turf" as const,
      title: "A DECADE OF HARD CORE PERFORMANCE ON THE TURF",
      subtitle: "since 2016",
      badgeText: "since 2016",
      imageUrl: "/media/gallery/turf-performance.webp",
      videoUrl: "/media/videos/performance-turf.webm",
      items: [
        { id: "s1", value: "10+", label: "YEARS ON TURF" },
        { id: "s2", value: "15+", label: "COUNTRIES SERVED IN SPORTS LEAGUES" },
        { id: "s3", value: "50+", label: "LEAGUES/TOURNAMENTS SPONSORED" },
        { id: "s4", value: "300+ Millions", label: "National TV Impressions" },
      ],
      sortOrder: 3,
    },
    { key: "elite_collaborations" as const, title: "ELITE COLLABORATIONS & SPONSORSHIPS", subtitle: "Leagues, federations and championship partnerships.", items: [], sortOrder: 4 },
    { key: "technical_partners" as const, title: "OUR TECHNICAL PARTNERS", subtitle: "Engineered with globally recognised performance fibres, stretch yarns and trims.", items: [], sortOrder: 5 },
    { key: "we_deliver" as const, title: "WE DELIVER", subtitle: "Nine specialised sportswear, uniform, retail and education divisions.", items: [], sortOrder: 6 },
    {
      key: "factory" as const,
      title: "OUR FACTORY & MANUFACTURING",
      subtitle: "End-to-end controlled production from technical fabric selection to rapid global dispatch.",
      items: [
        { step: "01", title: "Fabric Selection", detail: "Technical performance fibres inspected for weight and stretch." },
        { step: "02", title: "Design", detail: "Free custom artwork mock-ups and grading across every size." },
        { step: "03", title: "Cutting", detail: "Precision pattern cutting for ergonomic athletic fit." },
        { step: "04", title: "Printing", detail: "Colour-calibrated sublimation that never cracks or fades." },
        { step: "05", title: "Stitching", detail: "Reinforced flatlock and overlock construction." },
        { step: "06", title: "Quality Control", detail: "Multi-point garment, print and sizing inspection." },
        { step: "07", title: "Packaging", detail: "Player-tagged sorting for effortless squad distribution." },
        { step: "08", title: "Dispatch", detail: "Fast tracked shipping to England, South Africa & worldwide." },
      ],
      sortOrder: 7,
    },
    {
      key: "comparison" as const,
      title: "WHY FIELD GEAR BEATS CONVENTIONAL KIT SELLERS",
      subtitle: "BETTER THAN YOUR BEST",
      quoteText: "“Brands are not built in boardrooms or marketing campaigns alone. They are built over years of Performance, Trust, and Validation. For the last decade, Fieldgear has earned its place where it matters most — on the FIELD”",
      imageUrl: "/media/gallery/earned-on-field.webp",
      items: [
        { criteria: "Delivery", typical: "About 4 days or more to dispatch", fieldgear: "24 hrs super Fast delivery*" },
        { criteria: "Minimum order", typical: "Usually 10+", fieldgear: "No minimum quantity*" },
        { criteria: "Design", typical: "Templates, limited changes", fieldgear: "Free mock-Up and 100% Customisation" },
        { criteria: "Fabric", typical: "Generic polyester", fieldgear: "Technical Fabrics: Invista, Lycra, Repreve, Roica, Tencel" },
        { criteria: "Service", typical: "Order form, no named contact", fieldgear: "Dedicated Account Manager" },
        { criteria: "Track record", typical: "Local print shops and club orders", fieldgear: "Proven track record of last 10 Years" },
        { criteria: "Sports", typical: "Cricket and football first", fieldgear: "Sport Kits for more than 50 games" },
      ],
      sortOrder: 8,
    },
    { key: "testimonials" as const, title: "PLAYER STORIES & TESTIMONIALS", subtitle: "Clubs, schools and leagues kitted across England, South Africa and international tournaments.", items: [], sortOrder: 9 },
    { key: "league_actions" as const, title: "LEAGUE ACTIONS & TEAM PARTNERS", subtitle: "Match action photography and team kitting partner showcase.", items: [], sortOrder: 10 },
    {
      key: "explore_sports" as const,
      title: "Explore Sports",
      subtitle: "Precision custom kits engineered for every discipline — from Saturday club cricket to floodlit league arenas.",
      items: [],
      sortOrder: 11,
    },
    {
      key: "final_cta" as const,
      title: "READY TO BUILD YOUR TEAM IDENTITY?",
      subtitle: "Configure your colours, upload club crests, build your squad sizing list and request a tailored quotation.",
      ctaPrimaryLabel: "START DESIGNING YOUR KIT",
      ctaPrimaryHref: "/design-your-kit",
      ctaSecondaryLabel: "EXPLORE SPORTSWEAR",
      ctaSecondaryHref: "/products",
      imageUrl: "/media/hero/hero-cricket-wide.webp",
      items: [],
      sortOrder: 12,
    },
  ];

  for (const sec of sections) {
    const doc = await HomepageSection.findOneAndUpdate(
      { key: sec.key },
      { $setOnInsert: { ...sec, isVisible: true } },
      { upsert: true, new: true }
    );
    if (sec.key === "hero") {
      const firstSlideImg = (doc.items?.[0] as { imageUrl?: string } | undefined)?.imageUrl || "";
      const hasLegacyHeroVideo =
        doc.videoUrl === "/media/videos/hero-campaign.webm" ||
        (doc.items || []).some((s: { videoUrl?: string }) => s.videoUrl === "/media/videos/hero-campaign.webm");
      if (!doc.items?.length || firstSlideImg.startsWith("data:image/svg+xml")) {
        await HomepageSection.updateOne(
          { _id: doc._id },
          { $set: { items: sec.items, imageUrl: sec.imageUrl }, $unset: { videoUrl: 1 } }
        );
      } else if (hasLegacyHeroVideo) {
        const cleanedItems = (doc.items || []).map((item: Record<string, unknown>) => {
          if (item.videoUrl !== "/media/videos/hero-campaign.webm") return item;
          const copy = { ...item };
          delete copy.videoUrl;
          return copy;
        });
        await HomepageSection.updateOne(
          { _id: doc._id },
          {
            $set: { items: cleanedItems },
            ...(doc.videoUrl === "/media/videos/hero-campaign.webm" ? { $unset: { videoUrl: 1 } } : {}),
          }
        );
      }
    } else if ((sec.key === "performance_turf" || sec.key === "comparison" || sec.key === "final_cta") && (!doc.imageUrl || doc.imageUrl.startsWith("data:image/svg+xml"))) {
      await HomepageSection.updateOne(
        { _id: doc._id },
        { $set: { imageUrl: sec.imageUrl, ...(sec.videoUrl ? { videoUrl: sec.videoUrl } : {}) } }
      );
    }
  }

  // Never keep raw developer placeholder testimonials publicly visible
  await Testimonial.deleteMany({
    $or: [{ isPlaceholder: true }, { personName: { $regex: "^\\[Client Video" } }],
  });

  const galleryCount = await GalleryImage.countDocuments();
  const leagueActionSeeds = [
    { title: "Floodlit Match Kits in Action", category: "league_action" as const, imageUrl: "/media/gallery/league-football.webp", caption: "Sublimated match jerseys engineered for rain and night stadium turf", sport: "Football", isPlaceholder: false, isPublished: true, sortOrder: 1 },
    { title: "English Summer Club Cricket", category: "league_action" as const, imageUrl: "/media/sports/club-cricket.webp", caption: "Matched club whites, training kits and match-day teamwear on natural turf", sport: "Cricket", isPlaceholder: false, isPublished: true, sortOrder: 2 },
    { title: "Astroturf Field Hockey Matchwear", category: "league_action" as const, imageUrl: "/media/sports/hockey.webp", caption: "Lightweight breathable hockey kits crafted for rapid wing transitions", sport: "Hockey", isPlaceholder: false, isPublished: true, sortOrder: 3 },
    { title: "Indoor Hardwood Arena Singlets", category: "league_action" as const, imageUrl: "/media/gallery/league-basketball.webp", caption: "Lightweight court singlets for league clubs and championships", sport: "Basketball", isPlaceholder: false, isPublished: true, sortOrder: 4 },
    { title: "Championship Court Volleyball", category: "league_action" as const, imageUrl: "/media/sports/volleyball.webp", caption: "High-stretch articulated court tops built for unrestricted reach", sport: "Volleyball", isPlaceholder: false, isPublished: true, sortOrder: 5 },
    { title: "University & School Varsity Programme", category: "league_action" as const, imageUrl: "/media/gallery/varsity-campus.webp", caption: "Institutional teamwear for schools, sixth forms and universities", sport: "Education", isPlaceholder: false, isPublished: true, sortOrder: 6 },
  ];

  await GalleryImage.deleteMany({ isPlaceholder: true, imageUrl: { $regex: "^data:image/svg\\+xml" } });
  if (galleryCount === 0) {
    await GalleryImage.insertMany(leagueActionSeeds);
  } else {
    for (const item of leagueActionSeeds) {
      const exists = await GalleryImage.findOne({ category: "league_action", imageUrl: item.imageUrl });
      if (!exists) {
        await GalleryImage.create(item);
      }
    }
  }

  const demoCustEmail = "vastora.demo@example.com";
  let demoCustomer = await Customer.findOne({ email: demoCustEmail });
  if (!demoCustomer) {
    demoCustomer = await Customer.create({
      fullName: "Oliver Bennett (Demo)",
      email: demoCustEmail,
      passwordHash: await hashPassword("CustomerDemo!2026"),
      isRegistered: true,
      phone: "+44 20 7946 0000",
      companyOrTeamName: "VASTORA Corporate Cricket XI (Demo)",
      country: "England",
      primarySport: "Cricket",
      isActive: true,
    });
  }

  const enqCount = await Enquiry.countDocuments();
  if (enqCount === 0) {
    const year = new Date().getFullYear();
    await Counter.findByIdAndUpdate(`FG-${year}`, { $max: { seq: 1 } }, { upsert: true });
    await Enquiry.create({
      reference: `FG-${year}-0001`,
      customerId: demoCustomer._id,
      fullName: "Oliver Bennett (Demo)",
      companyOrTeamName: "VASTORA Corporate Cricket XI (Demo)",
      email: demoCustEmail,
      phone: "+44 20 7946 0000",
      country: "England",
      sport: "Cricket",
      productName: "Cricket Jersey",
      quantity: 9,
      teamMembers: [
        { memberName: "O. Bennett", playerNumber: "1", size: "L", quantity: 1 },
        { memberName: "H. Patel", playerNumber: "7", size: "M", quantity: 1 },
        { memberName: "S. Clarke", playerNumber: "10", size: "L", quantity: 1 },
        { memberName: "M. Davies", playerNumber: "14", size: "XL", quantity: 1 },
        { memberName: "R. Thompson", playerNumber: "18", size: "M", quantity: 1 },
        { memberName: "A. Brooks", playerNumber: "21", size: "L", quantity: 1 },
        { memberName: "J. Evans", playerNumber: "23", size: "S", quantity: 1 },
        { memberName: "K. Singh", playerNumber: "45", size: "XL", quantity: 1 },
        { memberName: "T. Walker", playerNumber: "99", size: "M", quantity: 1 },
      ],
      additionalRequirements: "Demonstration corporate team enquiry (9 cricket jerseys with VASTORA branding).",
      status: "New",
      source: "team-builder",
    });
  }

  await ContactEnquiry.init();
  console.log("Field Gear backend MongoDB seed completed.");
}

if (require.main === module) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed error:", err);
      process.exit(1);
    });
}

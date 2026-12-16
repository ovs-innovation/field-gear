import {
  Category,
  DesignElement,
  DesignTemplate,
  GalleryImage,
  HomepageSection,
  NavigationItem,
  Partner,
  Product,
  SiteSettings,
  Sport,
  TechnicalPartner,
  Testimonial,
} from "../models";
import { serializePublicProduct } from "../utils/product-serializer";

function sanitizePublicField(val?: string | null): string {
  if (!val) return "";
  if (val.includes("[Client") || /Replace placeholder/i.test(val)) return "";
  return val;
}

export async function getStorefrontLayoutData() {
  const [settings, navItems] = await Promise.all([
    SiteSettings.findOne({ key: "default" }).lean(),
    NavigationItem.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
  ]);

  const sanitizedSettings = settings
    ? {
        ...settings,
        contact: settings.contact
          ? {
              ...settings.contact,
              phone: sanitizePublicField(settings.contact.phone),
              email: sanitizePublicField(settings.contact.email),
              officeAddress: sanitizePublicField(settings.contact.officeAddress),
              factoryAddress: sanitizePublicField(settings.contact.factoryAddress),
              ukContactNote: sanitizePublicField(settings.contact.ukContactNote),
              southAfricaContactNote: sanitizePublicField(settings.contact.southAfricaContactNote),
            }
          : undefined,
        businessInfo: settings.businessInfo
          ? {
              ...settings.businessInfo,
              vatOrTaxId: sanitizePublicField(settings.businessInfo.vatOrTaxId),
            }
          : undefined,
      }
    : null;

  return {
    settings: sanitizedSettings,
    headerNav: navItems.filter((n) => n.location === "header"),
    footerExplore: navItems.filter((n) => n.location === "footer_explore"),
    footerSports: navItems.filter((n) => n.location === "footer_sports"),
    footerSupport: navItems.filter((n) => n.location === "footer_support"),
  };
}

export async function getHomepageData() {
  const [
    sections,
    partners,
    technicalPartners,
    weDeliverCategories,
    testimonials,
    gallery,
    featuredProductsRaw,
    sports,
  ] = await Promise.all([
    HomepageSection.find().sort({ sortOrder: 1 }).lean(),
    Partner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    TechnicalPartner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    Category.find({ kind: "we_deliver", isActive: true })
      .sort({ sortOrder: 1 })
      .lean(),
    Testimonial.find({ isPublished: true, isPlaceholder: { $ne: true } })
      .sort({ sortOrder: 1 })
      .lean(),
    GalleryImage.find({ isPublished: true }).sort({ sortOrder: 1 }).lean(),
    Product.find({ isPublished: true, isFeatured: true })
      .populate("sport", "name slug")
      .populate("category", "name slug kind")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Sport.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
  ]);

  const sectionMap = Object.fromEntries(sections.map((s) => [s.key, s]));
  const featuredProducts = featuredProductsRaw
    .map((p) => serializePublicProduct(p))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  return {
    sectionMap,
    eliteCollaborations: partners
      .filter((p) => p.type === "elite_collaboration")
      .map((p) => ({ ...p, description: sanitizePublicField(p.description) })),
    teamKittingPartners: partners
      .filter((p) => p.type === "team_kitting")
      .map((p) => ({ ...p, description: sanitizePublicField(p.description) })),
    technicalPartners,
    weDeliverCategories,
    testimonials,
    factoryImages: gallery.filter((g) => g.category === "factory"),
    leagueActionImages: gallery.filter((g) => g.category === "league_action"),
    featuredProducts,
    sports,
  };
}

export async function getDesignerBootstrapData() {
  const [templates, elements, sports, productsRaw] = await Promise.all([
    DesignTemplate.find({ isActive: true })
      .populate("sport", "name slug")
      .sort({ sortOrder: 1 })
      .lean(),
    DesignElement.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    Sport.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    Product.find({ isPublished: true, customisationEnabled: true })
      .populate("sport", "name slug")
      .sort({ name: 1 })
      .lean(),
  ]);

  return {
    templates,
    elements,
    sports,
    customisableProducts: productsRaw
      .map((p) => serializePublicProduct(p))
      .filter((p): p is NonNullable<typeof p> => p !== null),
  };
}

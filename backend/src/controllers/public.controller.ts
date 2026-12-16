import type { Request, Response } from "express";
import fs from "fs/promises";
import path from "path";
import {
  Category,
  ContactEnquiry,
  Customer,
  Enquiry,
  MediaAsset,
  NewsletterSubscriber,
  Product,
  ProductVariant,
  SavedDesign,
  Sport,
  Team,
  TeamMember,
  generateReference,
} from "../models";
import {
  contactEnquirySchema,
  enquirySubmissionSchema,
  newsletterSchema,
} from "../validators";
import {
  serializePublicProduct,
  serializePublicVariant,
} from "../utils/product-serializer";
import {
  getDesignerBootstrapData,
  getHomepageData,
  getStorefrontLayoutData,
} from "../services/publicData.service";
import {
  getLocalStorageDir,
  saveUploadedMedia,
} from "../services/storage.service";
import type { AuthenticatedRequest } from "../middleware/auth";

export async function getPublicLayout(_req: Request, res: Response) {
  const data = await getStorefrontLayoutData();
  res.json(data);
}

export async function getPublicHomepage(_req: Request, res: Response) {
  const data = await getHomepageData();
  res.json(data);
}

export async function getPublicDesignerBootstrap(_req: Request, res: Response) {
  const data = await getDesignerBootstrapData();
  res.json(data);
}

export async function getPublicSports(_req: Request, res: Response) {
  const items = await Sport.find({ isActive: true }).sort({ sortOrder: 1 }).lean();
  res.json({ items });
}

export async function getPublicCategoryBySlug(req: Request, res: Response) {
  const category = await Category.findOne({
    slug: req.params.slug,
    isActive: true,
  }).lean();
  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }

  const productsRaw = await Product.find({
    isPublished: true,
    $or: [{ category: category._id }, { weDeliverCategory: category._id }],
  })
    .populate("sport", "name slug")
    .populate("category", "name slug kind")
    .sort({ isFeatured: -1, createdAt: -1 })
    .lean();

  const products = productsRaw
    .map((p) => serializePublicProduct(p))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  res.json({ category, products });
}

export async function getPublicWeDeliverCategories(_req: Request, res: Response) {
  const items = await Category.find({ kind: "we_deliver", isActive: true })
    .sort({ sortOrder: 1 })
    .lean();
  res.json({ items });
}

export async function getPublicSitemapData(_req: Request, res: Response) {
  const [products, categories] = await Promise.all([
    Product.find({ isPublished: true }).select("slug updatedAt").lean(),
    Category.find({ isActive: true, kind: "we_deliver" })
      .select("slug updatedAt")
      .lean(),
  ]);
  res.json({ products, categories });
}

export async function listPublicProducts(req: Request, res: Response) {
  const q = String(req.query.q || "").trim();
  const sportSlug = String(req.query.sport || "").trim();
  const productType = String(req.query.type || "").trim();
  const categorySlug = String(req.query.category || "").trim();
  const size = String(req.query.size || "").trim();
  const color = String(req.query.color || "").trim();
  const sort = String(req.query.sort || "featured");

  const filter: Record<string, unknown> = { isPublished: true };

  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { shortDescription: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { productType: { $regex: q, $options: "i" } },
    ];
  }

  if (sportSlug) {
    const sportDoc = await Sport.findOne({ slug: sportSlug, isActive: true }).lean();
    if (sportDoc) filter.sport = sportDoc._id;
    else {
      res.json({ items: [] });
      return;
    }
  }

  if (categorySlug) {
    const catDoc = await Category.findOne({ slug: categorySlug, isActive: true }).lean();
    if (catDoc) {
      filter.$and = [
        ...(Array.isArray(filter.$and) ? filter.$and : []),
        { $or: [{ category: catDoc._id }, { weDeliverCategory: catDoc._id }] },
      ];
    }
  }

  if (productType) filter.productType = { $regex: `^${productType}$`, $options: "i" };
  if (size) filter.availableSizes = size;
  if (color) filter["availableColors.name"] = { $regex: color, $options: "i" };

  let sortStage: Record<string, 1 | -1> = { isFeatured: -1, createdAt: -1 };
  if (sort === "name_asc") sortStage = { name: 1 };
  if (sort === "newest") sortStage = { createdAt: -1 };

  const docs = await Product.find(filter)
    .populate("sport", "name slug")
    .populate("category", "name slug kind")
    .populate("weDeliverCategory", "name slug")
    .sort(sortStage)
    .lean();

  const items = docs
    .map((doc) => serializePublicProduct(doc))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  res.json({ items });
}

export async function getPublicProductBySlug(req: Request, res: Response) {
  const doc = await Product.findOne({
    slug: req.params.slug,
    isPublished: true,
  })
    .populate("sport", "name slug")
    .populate("category", "name slug kind")
    .populate("weDeliverCategory", "name slug")
    .lean();

  if (!doc) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const product = serializePublicProduct(doc);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const variantsRaw = await ProductVariant.find({
    productId: doc._id,
    isAvailable: true,
  }).lean();

  const variants = variantsRaw.map((v) =>
    serializePublicVariant(v, product.showPrice)
  );

  res.json({ product, variants });
}

export async function uploadPublicLogo(req: AuthenticatedRequest, res: Response) {
  if (!req.file) {
    res.status(400).json({ error: "No image file received." });
    return;
  }
  const folder = String(req.body?.folder || "customer-logos");
  const saved = await saveUploadedMedia({
    buffer: req.file.buffer,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    folder: folder === "design-previews" ? "design-previews" : "customer-logos",
  });

  const asset = await MediaAsset.create({
    filename: saved.filename,
    originalName: saved.originalName,
    mimeType: saved.mimeType,
    sizeBytes: saved.sizeBytes,
    url: saved.url,
    provider: saved.provider,
    publicId: saved.publicId,
    folder,
    uploadedByRole: req.customerSession ? "customer" : "guest",
  });

  res.json({
    asset: {
      id: String(asset._id),
      url: asset.url,
      filename: asset.filename,
      originalName: asset.originalName,
    },
  });
}

async function persistDataUrlPng(
  dataUrl: string | undefined,
  prefix: string
): Promise<string | undefined> {
  if (!dataUrl || !dataUrl.startsWith("data:image/png;base64,")) {
    return dataUrl;
  }
  const b64 = dataUrl.replace(/^data:image\/png;base64,/, "");
  const buffer = Buffer.from(b64, "base64");
  const saved = await saveUploadedMedia({
    buffer,
    originalName: `${prefix}.png`,
    mimeType: "image/png",
    folder: "design-previews",
  });
  return saved.url;
}

export async function getDesigns(req: AuthenticatedRequest, res: Response) {
  const designId = String(req.query.id || "");
  const guestSessionId = String(req.query.guestSessionId || "");

  if (designId) {
    const design = await SavedDesign.findById(designId).lean();
    if (!design) {
      res.status(404).json({ error: "Design not found" });
      return;
    }
    res.json({ design });
    return;
  }

  if (req.customerSession) {
    const items = await SavedDesign.find({ customerId: req.customerSession.sub })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ items });
    return;
  }

  if (guestSessionId) {
    const items = await SavedDesign.find({ guestSessionId })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ items });
    return;
  }

  res.json({ items: [] });
}

export async function saveDesign(req: AuthenticatedRequest, res: Response) {
  const body = req.body;
  let designCode = await generateReference("DSG");
  while (await SavedDesign.exists({ designCode })) {
    designCode = await generateReference("DSG");
  }

  const [previewFrontUrl, previewBackUrl, previewSideUrl] = await Promise.all([
    persistDataUrlPng(body.previewFrontDataUrl, `${designCode}-front`),
    persistDataUrlPng(body.previewBackDataUrl, `${designCode}-back`),
    persistDataUrlPng(body.previewSideDataUrl, `${designCode}-side`),
  ]);

  const saved = await SavedDesign.create({
    designCode,
    title: body.title || `Custom ${body.sportName || "Sports"} Kit`,
    customerId: req.customerSession?.sub,
    customerEmail: req.customerSession?.email,
    guestSessionId: body.guestSessionId,
    templateId: body.templateId || undefined,
    productId: body.productId || undefined,
    sportName: body.sportName || "Cricket",
    configuration: body.configuration,
    previewFrontUrl,
    previewBackUrl,
    previewSideUrl,
    uploadedLogos: body.uploadedLogos || [],
    status: "saved",
  });

  res.status(201).json({ design: saved });
}

export async function submitEnquiry(req: AuthenticatedRequest, res: Response) {
  const parsed = enquirySubmissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid enquiry form data." });
    return;
  }

  const data = parsed.data;
  let resolvedProductName = data.productName;
  if (data.productId) {
    const prod = await Product.findById(data.productId).lean();
    if (!prod || !prod.isPublished || !prod.enquiryEnabled) {
      res.status(400).json({ error: "Selected product is not available for enquiry." });
      return;
    }
    resolvedProductName = prod.name;
  }

  let customerId = req.customerSession?.sub;
  if (!customerId) {
    const existingCustomer = await Customer.findOne({ email: data.email.toLowerCase() });
    if (existingCustomer) {
      customerId = String(existingCustomer._id);
    } else {
      const createdCustomer = await Customer.create({
        fullName: data.fullName,
        email: data.email.toLowerCase(),
        phone: data.phone,
        companyOrTeamName: data.companyOrTeamName,
        country: data.country,
        primarySport: data.sport,
        isRegistered: false,
        isActive: true,
      });
      customerId = String(createdCustomer._id);
    }
  }

  let designSnapshot: Record<string, unknown> | undefined;
  let combinedLogos = [...data.uploadedLogos];
  if (data.savedDesignId) {
    const design = await SavedDesign.findById(data.savedDesignId);
    if (design) {
      design.status = "attached_to_enquiry";
      if (customerId && !design.customerId) {
        design.customerId = customerId as never;
      }
      await design.save();
      designSnapshot = {
        designCode: design.designCode,
        title: design.title,
        garmentSilhouette: design.configuration.garmentSilhouette,
        zones: design.configuration.zones,
        patternName: design.configuration.pattern?.name,
        previewFrontUrl: design.previewFrontUrl,
        previewBackUrl: design.previewBackUrl,
      };
      if (design.uploadedLogos?.length) {
        combinedLogos = [
          ...combinedLogos,
          ...design.uploadedLogos.map((l) => ({
            label: l.label,
            url: l.url,
            filename: l.filename,
          })),
        ];
      }
    }
  }

  const totalFromRoster = data.teamMembers.reduce((sum, m) => sum + m.quantity, 0);
  const finalQuantity =
    data.teamMembers.length > 0 ? totalFromRoster : data.quantity;

  let teamId: string | undefined;
  if (data.teamMembers.length > 0) {
    const team = await Team.create({
      name: `${data.companyOrTeamName} (${data.sport})`,
      clubOrCompany: data.companyOrTeamName,
      sportName: data.sport,
      country: data.country,
      contactEmail: data.email.toLowerCase(),
      customerId,
      savedDesignId: data.savedDesignId || undefined,
      totalQuantity: finalQuantity,
    });
    teamId = String(team._id);
  }

  let reference = await generateReference("FG");
  while (await Enquiry.exists({ reference })) {
    reference = await generateReference("FG");
  }

  const enquiry = await Enquiry.create({
    reference,
    customerId,
    fullName: data.fullName,
    companyOrTeamName: data.companyOrTeamName,
    email: data.email.toLowerCase(),
    phone: data.phone,
    country: data.country,
    sport: data.sport,
    productId: data.productId || undefined,
    productName: resolvedProductName || `${data.sport} Custom Kit`,
    quantity: finalQuantity,
    savedDesignId: data.savedDesignId || undefined,
    designSnapshot,
    teamId,
    teamMembers: data.teamMembers,
    uploadedLogos: combinedLogos,
    additionalRequirements: data.additionalRequirements,
    status: "New",
    source: data.source,
  });

  if (teamId && data.teamMembers.length > 0) {
    await TeamMember.insertMany(
      data.teamMembers.map((m, idx) => ({
        teamId,
        enquiryId: enquiry._id,
        memberName: m.memberName,
        playerNumber: m.playerNumber,
        size: m.size,
        quantity: m.quantity,
        sortOrder: idx,
      }))
    );
  }

  res.status(201).json({
    success: true,
    enquiry: {
      id: String(enquiry._id),
      reference: enquiry.reference,
      companyOrTeamName: enquiry.companyOrTeamName,
      sport: enquiry.sport,
      quantity: enquiry.quantity,
      createdAt: enquiry.createdAt,
    },
  });
}

export async function submitContactEnquiry(req: Request, res: Response) {
  const parsed = contactEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid contact form data." });
    return;
  }

  let reference = await generateReference("CE");
  while (await ContactEnquiry.exists({ reference })) {
    reference = await generateReference("CE");
  }
  const created = await ContactEnquiry.create({
    ...parsed.data,
    reference,
    status: "New",
  });

  res.status(201).json({ success: true, reference: created.reference });
}

export async function subscribeNewsletter(req: Request, res: Response) {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Valid email required." });
    return;
  }
  await NewsletterSubscriber.findOneAndUpdate(
    { email: parsed.data.email.toLowerCase() },
    { $set: { isSubscribed: true, source: parsed.data.source } },
    { upsert: true }
  );
  res.json({
    success: true,
    message: "Subscribed for Field Gear kit offers and new releases.",
  });
}

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

export async function serveLocalMedia(req: Request, res: Response) {
  const filename = String(req.params.filename || "");
  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || filename.includes("..")) {
    res.status(400).json({ error: "Invalid filename" });
    return;
  }

  const filePath = path.join(getLocalStorageDir(), filename);
  try {
    const fileBuffer = await fs.readFile(filePath);
    const ext = path.extname(filename).toLowerCase();
    res.setHeader("Content-Type", MIME_BY_EXT[ext] || "application/octet-stream");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.send(fileBuffer);
  } catch {
    res.status(404).json({ error: "File not found" });
  }
}

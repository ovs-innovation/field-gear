import type { Request, Response } from "express";
import { MediaAsset, Product, ProductImage, ProductVariant } from "../models";
import { productSchema, slugify } from "../validators";
import { saveUploadedMedia } from "../services/storage.service";

export async function listAdminProducts(req: Request, res: Response) {
  const q = String(req.query.q || "").trim();
  const sport = String(req.query.sport || "");
  const category = String(req.query.category || "");
  const published = String(req.query.published || "");

  const filter: Record<string, unknown> = {};
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { productType: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
    ];
  }
  if (sport) filter.sport = sport;
  if (category) filter.category = category;
  if (published === "true") filter.isPublished = true;
  if (published === "false") filter.isPublished = false;

  const items = await Product.find(filter)
    .populate("sport", "name slug")
    .populate("category", "name slug kind")
    .populate("weDeliverCategory", "name slug")
    .populate("defaultTemplateId", "name slug")
    .sort({ createdAt: -1 })
    .lean();

  res.json({ items });
}

export async function getAdminProduct(req: Request, res: Response) {
  const item = await Product.findById(req.params.id)
    .populate("sport", "name slug")
    .populate("category", "name slug")
    .populate("weDeliverCategory", "name slug")
    .lean();

  if (!item) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json({ item });
}

export async function createAdminProduct(req: Request, res: Response) {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid product data." });
    return;
  }

  const data = parsed.data;
  const baseSlug = slugify(data.slug || data.name);
  const existing = await Product.findOne({ slug: baseSlug });
  const finalSlug = existing
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug;

  const created = await Product.create({
    ...data,
    slug: finalSlug,
    weDeliverCategory: data.weDeliverCategory || undefined,
    defaultTemplateId: data.defaultTemplateId || undefined,
  });

  for (let i = 0; i < data.images.length; i++) {
    await ProductImage.create({
      productId: created._id,
      url: data.images[i].url,
      altText: data.images[i].altText || data.name,
      viewType: data.images[i].viewType,
      isPrimary: Boolean(data.images[i].isPrimary || i === 0),
      sortOrder: i,
    });
  }

  res.status(201).json({ item: created });
}

export async function updateAdminProduct(req: Request, res: Response) {
  const { id } = req.params;
  const body = req.body;
  const partialKeys = Object.keys(body);
  const isToggleOnly =
    partialKeys.length > 0 &&
    partialKeys.every((k) =>
      [
        "isPublished",
        "showPrice",
        "enquiryEnabled",
        "isFeatured",
        "customisationEnabled",
        "price",
        "currency",
      ].includes(k)
    );

  if (isToggleOnly) {
    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true, runValidators: true }
    );
    if (!updated) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json({ item: updated });
    return;
  }

  const parsed = productSchema.partial().safeParse(body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid update payload." });
    return;
  }

  const data = parsed.data;
  const updatePayload: Record<string, unknown> = { ...data };
  if ("weDeliverCategory" in data && !data.weDeliverCategory) {
    updatePayload.weDeliverCategory = undefined;
  }
  if ("defaultTemplateId" in data && !data.defaultTemplateId) {
    updatePayload.defaultTemplateId = undefined;
  }

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: updatePayload },
    { new: true, runValidators: true }
  );
  if (!updated) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  if (data.images) {
    await ProductImage.deleteMany({ productId: id });
    for (let i = 0; i < data.images.length; i++) {
      await ProductImage.create({
        productId: id,
        url: data.images[i].url,
        altText: data.images[i].altText || updated.name,
        viewType: data.images[i].viewType,
        isPrimary: Boolean(data.images[i].isPrimary || i === 0),
        sortOrder: i,
      });
    }
  }

  res.json({ item: updated });
}

export async function deleteAdminProduct(req: Request, res: Response) {
  const { id } = req.params;
  const deleted = await Product.findByIdAndDelete(id);
  if (!deleted) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  await Promise.all([
    ProductImage.deleteMany({ productId: id }),
    ProductVariant.deleteMany({ productId: id }),
  ]);
  res.json({ success: true });
}

export async function uploadAdminMedia(req: Request, res: Response) {
  if (!req.file) {
    res.status(400).json({ error: "No file provided." });
    return;
  }
  const folder = String(req.body?.folder || "admin");
  const saved = await saveUploadedMedia({
    buffer: req.file.buffer,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    folder,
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
    uploadedByRole: "admin",
  });

  res.status(201).json({ asset });
}

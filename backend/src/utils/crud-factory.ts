import type { Request, Response } from "express";
import type { Model } from "mongoose";
import { slugify } from "../validators";

export interface CrudOptions {
  searchFields?: string[];
  filterQueryParams?: string[];
  defaultSort?: Record<string, 1 | -1>;
  populate?: string[];
  autoSlugFrom?: string;
}

export function buildCrudController(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>,
  options: CrudOptions = {}
) {
  return {
    list: async (req: Request, res: Response) => {
      const q = String(req.query.q || "").trim();
      const page = Math.max(1, Number(req.query.page || 1));
      const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)));

      const filter: Record<string, unknown> = {};
      if (options.filterQueryParams) {
        for (const param of options.filterQueryParams) {
          const val = String(req.query[param] || "").trim();
          if (val) filter[param] = val;
        }
      }

      if (q && options.searchFields?.length) {
        filter.$or = options.searchFields.map((field) => ({
          [field]: { $regex: q, $options: "i" },
        }));
      }

      let query = model
        .find(filter)
        .sort(options.defaultSort || { sortOrder: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

      if (options.populate) {
        for (const path of options.populate) {
          query = query.populate(path);
        }
      }

      const [items, total] = await Promise.all([
        query.lean(),
        model.countDocuments(filter),
      ]);

      res.json({
        items,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    },

    create: async (req: Request, res: Response) => {
      const payload = { ...req.body };
      if (
        options.autoSlugFrom &&
        !payload.slug &&
        typeof payload[options.autoSlugFrom] === "string"
      ) {
        payload.slug = slugify(payload[options.autoSlugFrom]);
      }
      const item = await model.create(payload);
      res.status(201).json({ item });
    },

    update: async (req: Request, res: Response) => {
      const item = await model.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
      );
      if (!item) {
        res.status(404).json({ error: "Record not found" });
        return;
      }
      res.json({ item });
    },

    remove: async (req: Request, res: Response) => {
      const deleted = await model.findByIdAndDelete(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: "Record not found" });
        return;
      }
      res.json({ success: true });
    },
  };
}

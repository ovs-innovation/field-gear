"use client";

import React from "react";
import { CrudManager } from "@/components/CrudManager";
import { resolveMediaUrl } from "@/services/api";

export function CategoriesFeature() {
  return (
    <CrudManager
      title="Categories & We Deliver"
      subtitle="Manage the 9 'We Deliver' divisions and sportswear product-type categories."
      endpoint="/api/admin/categories"
      uploadFolder="categories"
      createLabel="Add Category"
      filterParam={{
        name: "kind",
        label: "Category Type",
        options: [
          { label: "We Deliver Division (9 Core)", value: "we_deliver" },
          { label: "Product Type Category", value: "product_type" },
        ],
      }}
      columns={[
        {
          key: "imageUrl",
          label: "Tile",
          render: (item) =>
            item.imageUrl ? (
              <img src={resolveMediaUrl(String(item.imageUrl))} alt={String(item.name)} className="w-12 h-12 object-cover rounded border border-fg-border" />
            ) : (
              <div className="w-12 h-12 rounded bg-fg-grey border border-fg-border" />
            ),
        },
        {
          key: "name",
          label: "Name",
          render: (item) => (
            <div>
              <div className="font-bold">{String(item.name)}</div>
              <div className="text-xs text-fg-slate">/{String(item.slug)}</div>
            </div>
          ),
        },
        {
          key: "kind",
          label: "Kind",
          render: (item) => (
            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-fg-grey">
              {item.kind === "we_deliver" ? "We Deliver" : "Product Type"}
            </span>
          ),
        },
        { key: "sortOrder", label: "Order" },
        { key: "isActive", label: "Active", render: (item) => (item.isActive ? "Active" : "Hidden") },
      ]}
      fields={[
        { name: "name", label: "Category Name", type: "text", required: true },
        { name: "slug", label: "Slug (optional auto)", type: "text" },
        {
          name: "kind",
          label: "Kind",
          type: "select",
          required: true,
          defaultValue: "we_deliver",
          options: [
            { label: "We Deliver Division", value: "we_deliver" },
            { label: "Product Type", value: "product_type" },
          ],
        },
        { name: "shortTagline", label: "Short Tagline", type: "text" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "highlights", label: "Highlights (comma-separated)", type: "tags" },
        { name: "imageUrl", label: "Tile Image", type: "image" },
        { name: "bannerImageUrl", label: "Category Banner Image", type: "image" },
        { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "isActive", label: "Active on Storefront", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

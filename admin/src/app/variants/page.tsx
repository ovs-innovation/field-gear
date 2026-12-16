"use client";

import React, { useEffect, useState } from "react";
import { CrudManager } from "@/components/CrudManager";
import { adminFetch } from "@/services/api";

export default function AdminVariantsPage() {
  const [productOpts, setProductOpts] = useState<{ label: string; value: string }[]>([]);

  useEffect(() => {
    adminFetch("/api/admin/products")
      .then((r) => r.json())
      .then((d) => {
        setProductOpts(
          (d.items || []).map((p: { _id: string; name: string }) => ({
            label: p.name,
            value: p._id,
          }))
        );
      })
      .catch(() => null);
  }, []);

  return (
    <CrudManager
      title="Product Variants"
      subtitle="Manage SKUs, colourways, fabric grades and size options linked to products."
      endpoint="/api/admin/variants"
      uploadFolder="variants"
      createLabel="Add Variant"
      columns={[
        { key: "sku", label: "SKU" },
        {
          key: "productId",
          label: "Product",
          render: (item) => {
            const p = item.productId as { name?: string } | undefined;
            return p?.name || String(item.productId || "—");
          },
        },
        { key: "variantName", label: "Variant" },
        {
          key: "colorName",
          label: "Colour",
          render: (item) => (
            <div className="flex items-center gap-2">
              <span
                className="w-4 h-4 rounded-full border border-fg-border inline-block"
                style={{ backgroundColor: String(item.colorHex || "#0B0B0C") }}
              />
              <span>{String(item.colorName)}</span>
            </div>
          ),
        },
        { key: "size", label: "Size" },
        {
          key: "isAvailable",
          label: "Available",
          render: (item) => (item.isAvailable ? "Yes" : "No"),
        },
      ]}
      fields={[
        {
          name: "productId",
          label: "Parent Product",
          type: "select",
          required: true,
          options: productOpts,
        },
        { name: "sku", label: "SKU Code", type: "text", required: true },
        { name: "variantName", label: "Variant Label", type: "text", required: true },
        { name: "colorName", label: "Colour Name", type: "text", required: true },
        { name: "colorHex", label: "Colour Hex (#0B1F3A)", type: "text", required: true, defaultValue: "#0B1F3A" },
        { name: "size", label: "Size", type: "text", required: true },
        { name: "fabricGrade", label: "Fabric Grade", type: "text" },
        { name: "priceOverride", label: "Price Override (shown only when product Show Price is enabled)", type: "number" },
        { name: "imageUrl", label: "Variant Image", type: "image" },
        { name: "isAvailable", label: "Available", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

"use client";

import React from "react";
import { CrudManager } from "@/components/CrudManager";

export default function AdminDesignElementsPage() {
  return (
    <CrudManager
      title="Kit Designer Assets"
      subtitle="Manage crests, sleeve badges, vector graphics and presets available inside the Kit Designer."
      endpoint="/api/admin/design-elements"
      uploadFolder="designer-assets"
      createLabel="Add Designer Asset"
      filterParam={{
        name: "type",
        label: "Asset Type",
        options: [
          { label: "Crest", value: "crest" },
          { label: "Badge", value: "badge" },
          { label: "Graphic", value: "graphic" },
          { label: "Pattern", value: "pattern" },
          { label: "Font Preset", value: "font_preset" },
        ],
      }}
      columns={[
        { key: "name", label: "Asset Name" },
        { key: "type", label: "Type" },
        { key: "category", label: "Category" },
        {
          key: "isActive",
          label: "Active",
          render: (item) => (item.isActive ? "Active" : "Inactive"),
        },
      ]}
      fields={[
        { name: "name", label: "Asset Name", type: "text", required: true },
        {
          name: "type",
          label: "Asset Type",
          type: "select",
          required: true,
          defaultValue: "crest",
          options: [
            { label: "Crest", value: "crest" },
            { label: "Badge", value: "badge" },
            { label: "Graphic", value: "graphic" },
            { label: "Pattern", value: "pattern" },
            { label: "Font Preset", value: "font_preset" },
          ],
        },
        { name: "category", label: "Category", type: "text", defaultValue: "Club Shields" },
        { name: "assetUrl", label: "Uploaded Asset Image (optional)", type: "image" },
        { name: "svgCode", label: "Inline SVG Markup (optional)", type: "textarea" },
        { name: "tags", label: "Tags", type: "tags" },
        { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "isActive", label: "Active", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

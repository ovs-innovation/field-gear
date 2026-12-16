"use client";

import React, { useEffect, useState } from "react";
import { CrudManager } from "@/components/CrudManager";
import { adminFetch, resolveMediaUrl } from "@/services/api";

export default function AdminTemplatesPage() {
  const [sports, setSports] = useState<{ label: string; value: string }[]>([]);

  useEffect(() => {
    adminFetch("/api/admin/sports")
      .then((r) => r.json())
      .then((d) =>
        setSports(
          (d.items || []).map((s: { _id: string; name: string }) => ({
            label: s.name,
            value: s._id,
          }))
        )
      )
      .catch(() => null);
  }, []);

  return (
    <CrudManager
      title="Design Templates"
      subtitle="Manage editable garment silhouettes, customisation zones and 2D/3D render specs."
      endpoint="/api/admin/templates"
      uploadFolder="templates"
      createLabel="Add Design Template"
      columns={[
        {
          key: "thumbnailUrl",
          label: "Preview",
          render: (item) =>
            item.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resolveMediaUrl(String(item.thumbnailUrl))}
                alt={String(item.name)}
                className="w-12 h-12 object-contain rounded border border-fg-border bg-fg-grey"
              />
            ) : (
              "—"
            ),
        },
        { key: "name", label: "Template Name" },
        { key: "garmentSilhouette", label: "Silhouette" },
        { key: "productType", label: "Product Type" },
        { key: "renderSpecVersion", label: "Render Spec" },
        {
          key: "isActive",
          label: "Active",
          render: (item) => (item.isActive ? "Active" : "Inactive"),
        },
      ]}
      fields={[
        { name: "name", label: "Template Name", type: "text", required: true },
        { name: "slug", label: "Slug (optional auto)", type: "text" },
        { name: "sport", label: "Sport", type: "select", options: sports },
        { name: "productType", label: "Product Type", type: "text", required: true, defaultValue: "Jerseys" },
        {
          name: "garmentSilhouette",
          label: "Garment Silhouette",
          type: "select",
          required: true,
          defaultValue: "jersey-vneck",
          options: [
            { label: "V-Neck Match Jersey", value: "jersey-vneck" },
            { label: "Crew Neck Jersey", value: "jersey-crew" },
            { label: "Polo Collar Jersey", value: "jersey-polo" },
            { label: "Sleeveless Singlet", value: "jersey-sleeveless" },
            { label: "Match Shorts", value: "shorts" },
            { label: "Hoodie", value: "hoodie" },
            { label: "Track Jacket", value: "jacket" },
          ],
        },
        {
          name: "availablePatterns",
          label: "Enabled Pattern IDs",
          type: "tags",
          defaultValue: ["solid", "vertical-stripes", "hoops", "chevron", "diagonal-sash", "pinstripes", "hex-mesh", "halftone-fade"],
        },
        { name: "thumbnailUrl", label: "Thumbnail Preview", type: "image" },
        { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "isActive", label: "Active in Kit Designer", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

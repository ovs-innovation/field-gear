"use client";

import React from "react";
import { CrudManager } from "@/components/CrudManager";
import { resolveMediaUrl } from "@/services/api";

export default function AdminGalleryPage() {
  return (
    <CrudManager
      title="Gallery & Factory Media"
      subtitle="Manage hero banners, factory production photographs and league action wall imagery."
      endpoint="/api/admin/gallery"
      uploadFolder="gallery"
      createLabel="Add Gallery Image"
      filterParam={{
        name: "category",
        label: "Gallery Section",
        options: [
          { label: "Factory & Manufacturing", value: "factory" },
          { label: "League Action Wall", value: "league_action" },
          { label: "Hero Slides", value: "hero" },
          { label: "Team Kitting", value: "team_kitting" },
          { label: "Education", value: "education" },
          { label: "CSR", value: "csr" },
        ],
      }}
      columns={[
        {
          key: "imageUrl",
          label: "Image",
          render: (item) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolveMediaUrl(String(item.imageUrl))}
              alt={String(item.title)}
              className="w-16 h-11 object-cover rounded border border-fg-border"
            />
          ),
        },
        { key: "title", label: "Title" },
        { key: "category", label: "Section" },
        { key: "sport", label: "Sport / Tag" },
        {
          key: "isPlaceholder",
          label: "Source",
          render: (item) =>
            item.isPlaceholder ? (
              <span className="text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                Placeholder
              </span>
            ) : (
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                Uploaded
              </span>
            ),
        },
      ]}
      fields={[
        { name: "title", label: "Image Title", type: "text", required: true },
        {
          name: "category",
          label: "Gallery Section",
          type: "select",
          required: true,
          defaultValue: "league_action",
          options: [
            { label: "League Action Wall", value: "league_action" },
            { label: "Factory & Manufacturing", value: "factory" },
            { label: "Hero Slides", value: "hero" },
            { label: "Team Kitting", value: "team_kitting" },
            { label: "Education", value: "education" },
            { label: "CSR", value: "csr" },
          ],
        },
        { name: "imageUrl", label: "High-Res Photo (min 2400px recommended)", type: "image", required: true },
        { name: "caption", label: "Caption", type: "text" },
        { name: "sport", label: "Sport / Tag", type: "text" },
        { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "isPlaceholder", label: "Is Placeholder", type: "boolean", defaultValue: false },
        { name: "isPublished", label: "Published", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

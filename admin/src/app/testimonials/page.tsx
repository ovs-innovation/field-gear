"use client";

import React from "react";
import { CrudManager } from "@/components/CrudManager";

export default function AdminTestimonialsPage() {
  return (
    <CrudManager
      title="Player Video Testimonials"
      subtitle="Replace placeholder slots with verified player video links, thumbnails and quotes."
      endpoint="/api/admin/testimonials"
      uploadFolder="testimonials"
      createLabel="Add Testimonial"
      columns={[
        { key: "personName", label: "Player / Contact" },
        { key: "roleOrTeam", label: "Team / Club" },
        { key: "sport", label: "Sport" },
        {
          key: "isPlaceholder",
          label: "Media Status",
          render: (item) => (
            <span
              className={`px-2 py-0.5 rounded text-xs font-bold ${
                item.isPlaceholder
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {item.isPlaceholder ? "Placeholder — Needs Client Media" : "Verified"}
            </span>
          ),
        },
        {
          key: "isPublished",
          label: "Visible",
          render: (item) => (item.isPublished ? "Yes" : "Hidden"),
        },
      ]}
      fields={[
        { name: "personName", label: "Player / Customer Name", type: "text", required: true },
        { name: "roleOrTeam", label: "Team / Club / Role", type: "text", required: true },
        { name: "sport", label: "Sport", type: "text" },
        { name: "quote", label: "Testimonial Statement", type: "textarea", required: true },
        { name: "videoUrl", label: "Video URL (MP4 / YouTube / Vimeo embed)", type: "text" },
        { name: "thumbnailUrl", label: "Video Thumbnail Image", type: "image" },
        { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "isPlaceholder", label: "Mark as Placeholder (uncheck once verified)", type: "boolean", defaultValue: false },
        { name: "isPublished", label: "Published", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

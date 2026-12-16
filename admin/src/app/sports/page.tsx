"use client";

import React from "react";
import { CrudManager } from "@/components/CrudManager";

export default function AdminSportsPage() {
  return (
    <CrudManager
      title="Sports Management"
      subtitle="Manage supported sports across the product catalogue, kit designer and enquiry forms."
      endpoint="/api/admin/sports"
      uploadFolder="sports"
      createLabel="Add Sport"
      columns={[
        {
          key: "name",
          label: "Sport",
          render: (item) => (
            <div>
              <div className="font-bold">{String(item.name)}</div>
              <div className="text-xs text-fg-slate">/{String(item.slug)}</div>
            </div>
          ),
        },
        { key: "description", label: "Description" },
        { key: "sortOrder", label: "Order" },
        {
          key: "isFeatured",
          label: "Featured",
          render: (item) => (item.isFeatured ? "Yes" : "No"),
        },
        {
          key: "isActive",
          label: "Status",
          render: (item) => (item.isActive ? "Active" : "Inactive"),
        },
      ]}
      fields={[
        { name: "name", label: "Sport Name", type: "text", required: true },
        { name: "slug", label: "Slug (optional auto)", type: "text" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "imageUrl", label: "Sport Banner Image", type: "image" },
        { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "isFeatured", label: "Featured Sport", type: "boolean", defaultValue: false },
        { name: "isActive", label: "Active", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

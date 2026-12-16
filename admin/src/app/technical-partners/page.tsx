"use client";

import React from "react";
import { CrudManager } from "@/components/CrudManager";
import { resolveMediaUrl } from "@/services/api";

export default function AdminTechnicalPartnersPage() {
  return (
    <CrudManager
      title="Technical Material Partners"
      subtitle="Manage verified technical fabric and trim suppliers (Invista, Lycra, 3M, Repreve, Roica, Tencel, Cotton, YKK)."
      endpoint="/api/admin/technical-partners"
      uploadFolder="technical-partners"
      createLabel="Add Technical Partner"
      columns={[
        {
          key: "logoUrl",
          label: "Logo",
          render: (item) =>
            item.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={resolveMediaUrl(String(item.logoUrl))}
                alt={String(item.name)}
                className="h-9 w-20 object-contain rounded border border-fg-border bg-white p-1"
              />
            ) : (
              "—"
            ),
        },
        { key: "name", label: "Brand" },
        { key: "materialOrTech", label: "Material / Technology" },
        { key: "shortDescription", label: "Summary" },
        { key: "sortOrder", label: "Order" },
      ]}
      fields={[
        { name: "name", label: "Partner Brand Name", type: "text", required: true },
        { name: "materialOrTech", label: "Material or Technology", type: "text", required: true },
        { name: "shortDescription", label: "Short Description", type: "textarea", required: true },
        { name: "fullDescription", label: "Detailed Technical Description", type: "textarea" },
        { name: "logoUrl", label: "Brand Logo (SVG / PNG)", type: "image" },
        { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "isVerified", label: "Verified", type: "boolean", defaultValue: true },
        { name: "isActive", label: "Active", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

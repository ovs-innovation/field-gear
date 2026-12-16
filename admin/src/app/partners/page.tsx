"use client";

import React from "react";
import { CrudManager } from "@/components/CrudManager";
import { resolveMediaUrl } from "@/services/api";

export default function AdminPartnersPage() {
  return (
    <CrudManager
      title="Partners & Elite Collaborations"
      subtitle="Manage elite league sponsorships, federation logos and team kitting partner emblems."
      endpoint="/api/admin/partners"
      uploadFolder="partners"
      createLabel="Add Partner"
      filterParam={{
        name: "type",
        label: "Partner Group",
        options: [
          { label: "Elite Collaborations & Sponsorships", value: "elite_collaboration" },
          { label: "Team Kitting Partners", value: "team_kitting" },
          { label: "League Partners", value: "league_partner" },
        ],
      }}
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
                className="w-11 h-11 object-contain rounded border border-fg-border bg-white p-1"
              />
            ) : (
              "—"
            ),
        },
        { key: "name", label: "Partner Name" },
        { key: "type", label: "Group" },
        { key: "sport", label: "Sport" },
        {
          key: "isVerified",
          label: "Verified",
          render: (item) => (item.isVerified ? "Verified" : "Pending"),
        },
      ]}
      fields={[
        { name: "name", label: "Partner Name", type: "text", required: true },
        {
          name: "type",
          label: "Section Group",
          type: "select",
          required: true,
          defaultValue: "elite_collaboration",
          options: [
            { label: "Elite Collaboration / Sponsorship", value: "elite_collaboration" },
            { label: "Team Kitting Partner", value: "team_kitting" },
            { label: "League Partner", value: "league_partner" },
          ],
        },
        { name: "sport", label: "Sport", type: "text" },
        { name: "logoUrl", label: "Square Logo (SVG / PNG)", type: "image" },
        { name: "photoUrl", label: "Collaboration Action Photo", type: "image" },
        { name: "description", label: "Notes / Description", type: "textarea" },
        { name: "websiteUrl", label: "Website URL", type: "text" },
        { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "isVerified", label: "Verified Official Partner", type: "boolean", defaultValue: true },
        { name: "isActive", label: "Active", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

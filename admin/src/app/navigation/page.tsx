"use client";

import React from "react";
import { CrudManager } from "@/components/CrudManager";

export default function AdminNavigationPage() {
  return (
    <CrudManager
      title="Navigation Management"
      subtitle="Manage header menu items, dropdowns and footer Explore / Sports / Support columns."
      endpoint="/api/admin/navigation"
      createLabel="Add Navigation Link"
      filterParam={{
        name: "location",
        label: "Menu Location",
        options: [
          { label: "Top Header", value: "header" },
          { label: "Footer — Explore", value: "footer_explore" },
          { label: "Footer — Sports", value: "footer_sports" },
          { label: "Footer — Support", value: "footer_support" },
        ],
      }}
      columns={[
        { key: "label", label: "Label" },
        { key: "href", label: "URL Path" },
        { key: "location", label: "Location" },
        { key: "sortOrder", label: "Order" },
        {
          key: "isActive",
          label: "Status",
          render: (item) => (item.isActive ? "Active" : "Hidden"),
        },
      ]}
      fields={[
        { name: "label", label: "Link Label", type: "text", required: true },
        { name: "href", label: "Target Path (/about, /products, etc.)", type: "text", required: true },
        {
          name: "location",
          label: "Location",
          type: "select",
          required: true,
          defaultValue: "header",
          options: [
            { label: "Top Header", value: "header" },
            { label: "Footer — Explore", value: "footer_explore" },
            { label: "Footer — Sports", value: "footer_sports" },
            { label: "Footer — Support", value: "footer_support" },
          ],
        },
        { name: "hasDropdown", label: "Has Dropdown Menu", type: "boolean", defaultValue: false },
        {
          name: "dropdownItems",
          label: "Dropdown Links (JSON array)",
          type: "json",
          placeholder: '[{"label":"Sub Link","href":"/path","description":"..."}]',
        },
        { name: "isHighlight", label: "Highlight Primary CTA", type: "boolean", defaultValue: false },
        { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
        { name: "isActive", label: "Active", type: "boolean", defaultValue: true },
      ]}
    />
  );
}

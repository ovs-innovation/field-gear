import React from "react";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import CustomerAccountClient from "@/components/CustomerAccountClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Customer & Team Account Portal",
  description:
    "Manage your saved custom kit designs, track team enquiries and review formal quotations.",
};

export default function AccountPage() {
  return (
    <StorefrontLayout>
      <CustomerAccountClient />
    </StorefrontLayout>
  );
}

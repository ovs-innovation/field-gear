import { Suspense } from "react";
import { QuotationsFeature } from "@/features/quotations/QuotationsFeature";

export default function AdminQuotationsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-fg-slate">Loading quotations...</div>}>
      <QuotationsFeature />
    </Suspense>
  );
}

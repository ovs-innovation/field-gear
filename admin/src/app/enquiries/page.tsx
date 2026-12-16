import { Suspense } from "react";
import { EnquiriesFeature } from "@/features/enquiries/EnquiriesFeature";

export default function AdminEnquiriesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-fg-slate">Loading enquiries...</div>}>
      <EnquiriesFeature />
    </Suspense>
  );
}

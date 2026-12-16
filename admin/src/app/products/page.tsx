import { Suspense } from "react";
import { ProductsFeature } from "@/features/products/ProductsFeature";

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-fg-slate">Loading products...</div>}>
      <ProductsFeature />
    </Suspense>
  );
}

import React from "react";
import { notFound } from "next/navigation";
import type { PublicProductDTO, PublicVariantDTO } from "@field-gear/shared";
import { StorefrontLayout } from "@/components/StorefrontLayout";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { getServerApiBase, safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let data: { product: PublicProductDTO; variants: PublicVariantDTO[] } | null = null;
  try {
    const res = await fetch(
      `${getServerApiBase()}/api/products/${encodeURIComponent(slug)}`,
      { cache: "no-store" }
    );
    if (res.status === 404) notFound();
    if (res.ok) data = await res.json();
  } catch {
    notFound();
  }

  if (!data?.product) notFound();

  const allRes = await safeServerApiGet<{ items: PublicProductDTO[] }>(
    "/api/products",
    { items: [] }
  );
  const currentSportSlug = data.product.sport?.slug;
  const others = allRes.items.filter((p) => p.slug !== data!.product.slug);
  const sameSport = others.filter((p) => p.sport?.slug === currentSportSlug);
  const relatedProducts = [...sameSport, ...others.filter((p) => p.sport?.slug !== currentSportSlug)].slice(0, 4);

  return (
    <StorefrontLayout>
      <ProductDetailClient
        product={data.product}
        variants={data.variants}
        relatedProducts={relatedProducts}
      />
    </StorefrontLayout>
  );
}

import type { MetadataRoute } from "next";
import { safeServerApiGet } from "@/services/api";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/about",
    "/design-your-kit",
    "/team-builder",
    "/products",
    "/collaborations",
    "/partners",
    "/education",
    "/csr",
    "/contact",
    "/enquiry",
  ].map((p) => ({ url: `${base}${p}`, lastModified: new Date() }));

  const data = await safeServerApiGet<{
    products: { slug: string; updatedAt?: string }[];
    categories: { slug: string; updatedAt?: string }[];
  }>("/api/public/sitemap", { products: [], categories: [] });

  return [
    ...staticRoutes,
    ...data.products.map((p) => ({
      url: `${base}/products/${p.slug}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
    })),
    ...data.categories.map((c) => ({
      url: `${base}/categories/${c.slug}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt) : new Date(),
    })),
  ];
}

import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/queries";

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const staticRoutes: Array<{ path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }> = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/boutique", priority: 0.9, changeFrequency: "daily" },
  { path: "/boutique?categorie=buches", priority: 0.8, changeFrequency: "weekly" },
  { path: "/boutique?categorie=granules", priority: 0.8, changeFrequency: "weekly" },
  { path: "/boutique?categorie=charbon", priority: 0.8, changeFrequency: "weekly" },
  { path: "/boutique?categorie=allume-feu", priority: 0.7, changeFrequency: "weekly" },
  { path: "/boutique?categorie=accessoires", priority: 0.7, changeFrequency: "weekly" },
  { path: "/a-propos", priority: 0.6, changeFrequency: "monthly" },
  { path: "/livraison", priority: 0.6, changeFrequency: "monthly" },
  { path: "/faq", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const pages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  try {
    const products = await getProducts({ pageSize: 48, sort: "newest" });
    for (const product of products.items) {
      pages.push({
        url: `${baseUrl}/produit/${product.slug}`,
        lastModified: new Date(product.updated_at.replace(" ", "T")),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    // The database may be unavailable during a static build; keep the core routes.
  }

  return pages;
}

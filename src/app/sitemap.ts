import type { MetadataRoute } from "next";
import {
  getPublishedContents,
  getPublishedSaints,
  getPublishedTemples,
} from "@/lib/data/repository";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://divyaprabhavani.in";
  const [contents, temples, saints] = await Promise.all([
    getPublishedContents(),
    getPublishedTemples(),
    getPublishedSaints(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/arunodaya`, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/sandhya-deep`, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/temples`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/manohar`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/dhyan`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/library`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/saints`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/disclaimer`, changeFrequency: "monthly", priority: 0.3 },
  ];

  const contentRoutes: MetadataRoute.Sitemap = contents.map((item) => ({
    url: `${baseUrl}/${item.moduleId}/${item.slug}`,
    lastModified: item.updatedAt,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const templeRoutes: MetadataRoute.Sitemap = temples.map((t) => ({
    url: `${baseUrl}/temples/${t.slug}`,
    lastModified: t.updatedAt,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const saintRoutes: MetadataRoute.Sitemap = saints.map((s) => ({
    url: `${baseUrl}/saints/${s.slug}`,
    lastModified: s.updatedAt,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...contentRoutes, ...templeRoutes, ...saintRoutes];
}

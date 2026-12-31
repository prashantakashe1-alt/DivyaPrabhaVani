import type { MetadataRoute } from "next";
import {
  getPublishedContents,
  getPublishedSaints,
  getPublishedTemples,
} from "@/lib/data/repository";

import { SITE_URL } from "@/lib/seo/site-config";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;
  const [contents, temples, saints] = await Promise.all([
    getPublishedContents(),
    getPublishedTemples(),
    getPublishedSaints(),
  ]);

  const todayIso = new Date().toISOString();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: todayIso, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/mantra-card`, lastModified: todayIso, changeFrequency: "daily", priority: 0.95 },
    { url: `${baseUrl}/arunodaya`, lastModified: todayIso, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/sandhya-deep`, lastModified: todayIso, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/kavach`, lastModified: todayIso, changeFrequency: "weekly", priority: 0.95 },
    { url: `${baseUrl}/temples`, lastModified: todayIso, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/manohar`, lastModified: todayIso, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/bal-sanskar`, lastModified: todayIso, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/dhyan`, lastModified: todayIso, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/library`, lastModified: todayIso, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/saints`, lastModified: todayIso, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: todayIso, changeFrequency: "monthly", priority: 0.85 },
    { url: `${baseUrl}/contact`, lastModified: todayIso, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/disclaimer`, lastModified: todayIso, changeFrequency: "monthly", priority: 0.3 },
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

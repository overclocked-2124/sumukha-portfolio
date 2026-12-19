import type { MetadataRoute } from "next";
import { projects, siteConfig, writingNotes } from "@/data/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteConfig.siteUrl}/`, priority: 1.0 },
    { url: `${siteConfig.siteUrl}/projects`, priority: 0.9 },
    { url: `${siteConfig.siteUrl}/writing`, priority: 0.85 },
    { url: `${siteConfig.siteUrl}/about`, priority: 0.85 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${siteConfig.siteUrl}/projects/${p.slug}`,
    priority: p.featured ? 0.9 : 0.75,
  }));

  const writingRoutes: MetadataRoute.Sitemap = writingNotes.map((w) => ({
    url: `${siteConfig.siteUrl}/writing/${w.slug}`,
    priority: 0.8,
  }));

  return [...staticRoutes, ...projectRoutes, ...writingRoutes];
}

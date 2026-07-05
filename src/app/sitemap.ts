import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { courses } from "@/data/courses";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = ["", "/about", "/courses", "/contact", "/inquiry", "/verify-certificate"].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8,
    }),
  );

  // Pre-fill the inquiry/apply flow per course so each program is indexable.
  const courseRoutes = courses.map((c) => ({
    url: `${base}/inquiry?course=${encodeURIComponent(c.slug)}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...courseRoutes];
}

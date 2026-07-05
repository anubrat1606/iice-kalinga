import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const base = siteConfig.url.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Keep private portals & APIs out of search results.
      disallow: ["/admin", "/student", "/faculty", "/api", "/login", "/register"],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}

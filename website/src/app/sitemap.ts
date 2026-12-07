import type { MetadataRoute } from "next";
import { KODORUN_PRODUCT } from "@/data/kodorun";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "", changeFrequency: "weekly" as const, priority: 1 },
    { path: "/kodorun", changeFrequency: "weekly" as const, priority: 0.95 },
    { path: "/pocket", changeFrequency: "weekly" as const, priority: 0.95 },
    { path: "/install", changeFrequency: "monthly" as const, priority: 0.9 },
    { path: "/docs", changeFrequency: "weekly" as const, priority: 0.9 },
    { path: "/privacy", changeFrequency: "monthly" as const, priority: 0.6 },
    { path: "/terms", changeFrequency: "monthly" as const, priority: 0.5 },
  ];

  return routes.map((route) => ({
    url: `${KODORUN_PRODUCT.siteUrl}${route.path}`,
    lastModified: new Date("2026-12-05T00:00:00Z"),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}

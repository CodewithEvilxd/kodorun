import type { MetadataRoute } from "next";
import { KODORUN_PRODUCT } from "@/data/kodorun";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${KODORUN_PRODUCT.siteUrl}/sitemap.xml`,
    host: KODORUN_PRODUCT.siteUrl,
  };
}

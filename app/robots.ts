import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/**
 * Everything stays crawlable on purpose: link-preview bots (e.g. Twitterbot)
 * obey robots.txt, so blocking /c or /api/og would break carol previews.
 * Carol pages opt out of search results with a noindex tag instead.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteUrl()).toString(),
  };
}

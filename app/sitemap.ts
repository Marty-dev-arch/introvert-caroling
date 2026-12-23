import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** The public pages. Carol links (/c) are private and left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: new URL(path, base).toString(),
    changeFrequency: "monthly",
    priority,
  });
  return [page("/", 1), page("/create", 0.9), page("/wish-wall", 0.8), page("/about", 0.5), page("/privacy", 0.3), page("/contact", 0.3)];
}

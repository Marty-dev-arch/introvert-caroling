import type { Metadata } from "next";
import { SITE_NAME, siteUrl } from "@/lib/site";

export const SITE_TITLE = "E-Caroling: send a singing Christmas carol";

export const SITE_DESCRIPTION =
  "Pick cute carolers and a Christmas song, then send the link. Your friend opens it and the choir sings at their door. Free, no app and no sign-up.";

export const SITE_KEYWORDS = [
  "e-caroling",
  "e caroling",
  "online carolling",
  "online caroling",
  "Christmas carol card",
  "singing Christmas card",
  "virtual carolers",
  "send a Christmas carol",
  "Christmas e-card",
  "pamasko",
  "namamasko po",
  "Paskong Pilipino",
];

export const OG_IMAGE = {
  url: "/api/og",
  width: 1200,
  height: 630,
  alt: "Cute carolers singing at a door",
};

/**
 * Metadata for a public page: its title (the layout adds "| E-Caroling"),
 * description, canonical URL and link-preview tags.
 *
 * Next.js replaces `openGraph` and `twitter` whole rather than merging them with
 * the layout's, so every page sets the full set here.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const shareTitle = title ? `${title} | ${SITE_NAME}` : SITE_TITLE;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_PH",
      url: path,
      title: shareTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

/** Structured data for the home page, so search engines know what the site is. */
export function homeJsonLd() {
  const url = siteUrl().toString();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}#website`,
        url,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
      },
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        url,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        applicationCategory: "EntertainmentApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript and audio.",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
    ],
  };
}

/** Serialises JSON-LD for a <script> tag, escaping "<" so it can't close the tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  // Link-preview crawlers (Messenger, Viber, Telegram…) don't run JavaScript, so
  // every visitor gets metadata in <head>. Ours is instant, so nothing waits on it.
  htmlLimitedBots: /.*/,
  // The OG image reads these at request time; make sure they ship with the function.
  outputFileTracingIncludes: {
    "/api/og": ["./assets/fonts/**", "./public/characters/**"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

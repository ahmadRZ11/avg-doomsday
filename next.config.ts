import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  images: {
    // AVIF first (roughly a fifth smaller than WebP here), WebP as the fallback.
    formats: ["image/avif", "image/webp"],
    // Capped at 2560: the full-bleed art sits under dark grades and fog, so a 3840px request on
    // large retina screens costs bandwidth without visible gain. Sources are 2560px at most anyway.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2560],
  },
  partialPrefetching: true,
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

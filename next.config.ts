import type { NextConfig } from "next";

// Rein statische Seite: `next build` schreibt alles nach `out/`.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  // Zwei Root-Layouts (de/en) – die 404-Seite braucht deshalb ein eigenes Dokument.
  experimental: { globalNotFound: true },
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

import type { NextConfig } from "next";

// Production rewrites target the deployed API directly so they do not depend
// on Vercel environment-variable availability during the build.
const apiOrigin =
  process.env.NODE_ENV === "production"
    ? "https://paysplit-api-4idv.onrender.com"
    : process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  // The dev server is opened at 127.0.0.1, not localhost. Allow both so
  // HMR and dev assets are not blocked (dev only, ignored in production).
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }];
  },
};

export default nextConfig;

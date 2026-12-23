import type { NextConfig } from "next";

/**
 * Where FastAPI listens, seen from the Next.js server (not the browser).
 * Local: http://localhost:8000 · Compose: http://server:8000 · Hosted: the server's URL.
 * Rewrites are resolved at build time, so set this before `next build`.
 */
const apiInternalUrl = process.env.API_INTERNAL_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // Self-contained server for docker/client.Dockerfile. Vercel and `next start` don't need it.
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // UploadThing file URLs (media library).
    remotePatterns: [
      { protocol: "https", hostname: "*.ufs.sh", pathname: "/f/**" },
      { protocol: "https", hostname: "utfs.io", pathname: "/f/**" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return {
      // Run before app routes, so /api/* always reaches FastAPI. The browser only
      // ever talks to this origin: cookies stay first-party and no CORS is needed.
      // Exceptions, handled by Next.js itself: /api/uploadthing (file router) and
      // /api/revalidate (the worker refreshing cached pages).
      beforeFiles: [
        {
          source: "/api/:path((?!uploadthing(?:/|$)|revalidate(?:/|$)).*)",
          destination: `${apiInternalUrl}/api/:path`,
        },
      ],
    };
  },
};

export default nextConfig;

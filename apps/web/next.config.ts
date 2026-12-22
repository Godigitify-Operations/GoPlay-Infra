import type { NextConfig } from "next";

/**
 * Where FastAPI listens, seen from the Next.js server (not the browser).
 * Local: http://localhost:8000 · Compose: http://api:8000 · Hosted: the API container URL.
 * Rewrites are resolved at build time, so set this before `next build`.
 */
const apiInternalUrl = process.env.API_INTERNAL_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Shared workspace packages ship TypeScript source.
  transpilePackages: ["@goplay/ui", "@goplay/api-client"],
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
      // Exception: /api/uploadthing is the Next.js file router (step 3).
      beforeFiles: [
        {
          source: "/api/:path((?!uploadthing(?:/|$)).*)",
          destination: `${apiInternalUrl}/api/:path`,
        },
      ],
    };
  },
};

export default nextConfig;

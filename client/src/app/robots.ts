import type { MetadataRoute } from "next";

import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/account",
          "/api/",
          "/cart",
          "/catalogue",
          "/checkout",
          "/dashboard",
          "/enquiries",
          "/forgot-password",
          "/login",
          "/order",
          "/quote/sent",
          "/register",
          "/reset-password",
          "/verify-email",
        ],
      },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}

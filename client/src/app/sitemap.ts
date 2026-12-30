import type { MetadataRoute } from "next";

import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { allProductItems } from "@/content/products";
import { serviceGroupConfigs } from "@/content/services";
import { getIndustriesNav } from "@/lib/api/industries";
import { getAllProjectSlugs } from "@/lib/api/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = site.url;
  const [industriesNav, projectSlugs] = await Promise.all([
    getIndustriesNav(),
    getAllProjectSlugs(),
  ]);

  const staticPaths: {
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }[] = [
      { path: routes.home, changeFrequency: "weekly", priority: 1 },
      { path: routes.public.products, changeFrequency: "weekly", priority: 0.9 },
      { path: routes.public.services, changeFrequency: "weekly", priority: 0.9 },
      { path: routes.public.projects, changeFrequency: "weekly", priority: 0.8 },
      { path: routes.public.industries, changeFrequency: "monthly", priority: 0.8 },
      { path: routes.public.shop, changeFrequency: "weekly", priority: 0.8 },
      { path: routes.public.about, changeFrequency: "monthly", priority: 0.7 },
      { path: routes.public.quote, changeFrequency: "monthly", priority: 0.8 },
      { path: routes.public.contact, changeFrequency: "monthly", priority: 0.7 },
      { path: routes.public.faq, changeFrequency: "monthly", priority: 0.6 },
      { path: "/guides", changeFrequency: "weekly", priority: 0.7 },
      { path: routes.public.privacy, changeFrequency: "yearly", priority: 0.3 },
      { path: routes.public.terms, changeFrequency: "yearly", priority: 0.3 },
      { path: routes.public.photoCredits, changeFrequency: "yearly", priority: 0.1 },
      {
        path: routes.public.shippingReturns,
        changeFrequency: "yearly",
        priority: 0.3,
      },
    ];

  const productEntries: MetadataRoute.Sitemap = allProductItems.map((item) => ({
    url: `${baseUrl}${routes.public.product(item.slug)}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const serviceEntries: MetadataRoute.Sitemap = serviceGroupConfigs.flatMap(
    (group) =>
      group.services.map((service) => ({
        url: `${baseUrl}${routes.public.service(service.slug)}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
  );

  const industryEntries: MetadataRoute.Sitemap = industriesNav.map((ind) => ({
    url: `${baseUrl}${routes.public.industry(ind.slug)}`,
    ...(ind.updatedAt ? { lastModified: new Date(ind.updatedAt) } : {}),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const projectEntries: MetadataRoute.Sitemap = projectSlugs.map((proj) => ({
    url: `${baseUrl}${routes.public.project(proj.slug)}`,
    ...(proj.updatedAt ? { lastModified: new Date(proj.updatedAt) } : {}),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    ...staticPaths.map((entry) => ({
      url: `${baseUrl}${entry.path}`,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    })),
    ...industryEntries,
    ...projectEntries,
    ...productEntries,
    ...serviceEntries,
  ];
}

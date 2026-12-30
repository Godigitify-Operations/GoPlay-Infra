import type { Metadata } from "next";

import { HubHero } from "@/components/industries/hub-hero";
import { HubIndexList } from "@/components/industries/hub-index-list";
import { HubProcess } from "@/components/industries/hub-process";
import { HubProjects } from "@/components/industries/hub-projects";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { getIndustriesHub } from "@/lib/api/industries";

export async function generateMetadata(): Promise<Metadata> {
  const { hub } = await getIndustriesHub();
  const canonical = `${site.url}${routes.public.industries}`;
  return {
    title: hub.seoTitle,
    description: hub.seoDescription,
    alternates: { canonical },
    openGraph: {
      title: hub.seoTitle,
      description: hub.seoDescription,
      url: canonical,
      type: "website",
    },
  };
}

export default async function IndustriesPage() {
  const { hub, industries, projects } = await getIndustriesHub();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: site.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Industries",
        item: `${site.url}${routes.public.industries}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <HubHero hub={hub} industries={industries} />
      <HubIndexList industries={industries} />
      <HubProcess />
      <HubProjects industries={industries} projects={projects} />
    </>
  );
}

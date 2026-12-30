import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { DetailHero } from "@/components/industries/detail-hero";
import { DetailNeeds } from "@/components/industries/detail-needs";
import { DetailNextIndustry } from "@/components/industries/detail-next-industry";
import { DetailPackages } from "@/components/industries/detail-packages";
import { DetailProjects } from "@/components/industries/detail-projects";
import { DetailSolutionsCarousel } from "@/components/industries/detail-solutions-carousel";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { getIndustriesNav, getIndustryDetail } from "@/lib/api/industries";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const nav = await getIndustriesNav();
  return nav.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const res = await getIndustryDetail(slug);
  if (res.kind !== "ok") {
    return { title: "Industry not found" };
  }
  const { industry } = res.data;
  const canonical = `${site.url}${routes.public.industry(industry.slug)}`;
  return {
    title: industry.seoTitle,
    description: industry.seoDescription,
    alternates: { canonical },
    openGraph: {
      title: industry.seoTitle,
      description: industry.seoDescription,
      url: canonical,
      type: "website",
      images: industry.ogImageUrl ? [{ url: industry.ogImageUrl }] : undefined,
    },
  };
}

async function IndustryDetailContent({ params }: PageProps) {
  const { slug } = await params;
  const res = await getIndustryDetail(slug);

  if (res.kind === "redirect") {
    permanentRedirect(routes.public.industry(res.to));
  }
  if (res.kind === "not_found") {
    notFound();
  }

  const {
    industry,
    prevIndustry,
    nextIndustry,
    needs,
    solutions,
    packages,
    projects,
    others,
  } = res.data;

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
      {
        "@type": "ListItem",
        position: 3,
        name: industry.name,
        item: `${site.url}${routes.public.industry(industry.slug)}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <DetailHero
        industry={industry}
        needs={needs}
        prevIndustry={prevIndustry}
        nextIndustry={nextIndustry}
      />
      <DetailNeeds
        shortName={industry.shortName}
        heroSub={industry.heroSub}
        needs={needs}
      />
      <DetailSolutionsCarousel
        shortName={industry.shortName}
        solutions={solutions}
      />
      <DetailPackages industrySlug={industry.slug} packages={packages} />
      <DetailProjects
        industrySlug={industry.slug}
        shortName={industry.shortName}
        projects={projects}
      />
      <DetailNextIndustry nextIndustry={nextIndustry} others={others} />
    </>
  );
}

export default function IndustryDetailPage(props: PageProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <IndustryDetailContent {...props} />
    </Suspense>
  );
}

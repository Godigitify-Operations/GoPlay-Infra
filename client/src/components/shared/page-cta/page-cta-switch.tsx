"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import type { IndustryNavItem } from "@/lib/api/industries";

import { IndustriesCta } from "./industries-cta";

type PageCtaSwitchProps = {
  industriesNav: readonly IndustryNavItem[];
  projectIndustryMap?: Record<string, string>;
  globalCta: ReactNode;
};

function PageCtaSwitchInner({
  industriesNav,
  projectIndustryMap = {},
  globalCta,
}: PageCtaSwitchProps) {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();

  if (pathname === "/industries") {
    return (
      <IndustriesCta
        key="ind-hub"
        industries={industriesNav}
        hideSeePage={false}
      />
    );
  }

  if (pathname.startsWith("/industries/")) {
    const slug = pathname.slice("/industries/".length).split("/")[0];
    return (
      <IndustriesCta
        key={`ind-${slug}`}
        industries={industriesNav}
        preselectSlug={slug}
        hideSeePage
      />
    );
  }

  if (pathname === "/projects") {
    const filterIndustry = searchParams.get("industry");
    return (
      <IndustriesCta
        key={`prj-hub-${filterIndustry ?? "default"}`}
        industries={industriesNav}
        preselectSlug={filterIndustry}
        hideSeePage={false}
      />
    );
  }

  if (pathname.startsWith("/projects/")) {
    const slug = pathname.slice("/projects/".length).split("/")[0];
    const industrySlug = projectIndustryMap[slug] ?? null;
    return (
      <IndustriesCta
        key={`prj-${slug}`}
        industries={industriesNav}
        preselectSlug={industrySlug}
        hideSeePage={false}
      />
    );
  }

  return <>{globalCta}</>;
}

/** Shows IndustriesCta on /industries/* and /projects/*; keeps GlobalCta everywhere else. */
export function PageCtaSwitch(props: PageCtaSwitchProps) {
  return (
    <Suspense fallback={<>{props.globalCta}</>}>
      <PageCtaSwitchInner {...props} />
    </Suspense>
  );
}

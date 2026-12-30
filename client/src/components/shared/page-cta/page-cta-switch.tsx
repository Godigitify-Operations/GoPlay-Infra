"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import type { IndustryNavItem } from "@/lib/api/industries";

import { IndustriesCta } from "./industries-cta";

type PageCtaSwitchProps = {
  industriesNav: readonly IndustryNavItem[];
  globalCta: ReactNode;
};

function PageCtaSwitchInner({
  industriesNav,
  globalCta,
}: PageCtaSwitchProps) {
  const pathname = usePathname() || "/";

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
        key={slug}
        industries={industriesNav}
        preselectSlug={slug}
        hideSeePage
      />
    );
  }

  return <>{globalCta}</>;
}

/** Shows the Industries CTA on /industries/* and keeps GlobalCta everywhere else. */
export function PageCtaSwitch(props: PageCtaSwitchProps) {
  return (
    <Suspense fallback={<>{props.globalCta}</>}>
      <PageCtaSwitchInner {...props} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";

import { HideOnCheckout } from "@/components/layout/chrome-hide-on-checkout";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/navbar/site-header";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import {
  CursorFollower,
  ScrollProgress,
  SmoothScroll,
} from "@/components/motion";
import { GlobalCta } from "@/components/shared/global-cta/global-cta";
import { PageCtaSwitch } from "@/components/shared/page-cta/page-cta-switch";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import {
  getProductGroups,
  getServiceGroups,
} from "@/features/catalogue/queries";
import { getContactDetails, getMenuPromos } from "@/features/content/queries";
import { getIndustriesNav } from "@/lib/api/industries";
import { getAllProjectSlugs, getProjectsNav } from "@/lib/api/projects";

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
};

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const [products, services, contact, promos, industriesNav, projectsNav, projectSlugs] =
    await Promise.all([
      getProductGroups(),
      getServiceGroups(),
      getContactDetails(),
      getMenuPromos(),
      getIndustriesNav(),
      getProjectsNav(),
      getAllProjectSlugs(),
    ]);

  const projectIndustryMap = Object.fromEntries(
    projectSlugs.map((p) => [p.slug, p.industrySlug]),
  );

  return (
    <SmoothScroll>
      <div
        data-theme="public"
        className="flex flex-1 flex-col bg-background font-sans text-foreground"
      >
        <ScrollProgress />
        <CursorFollower />
        <HideOnCheckout>
          <SiteHeader
            phone={contact.phone}
            email={contact.email}
            promos={promos}
            industriesNav={industriesNav}
            projectsNav={projectsNav}
            cartCount={0}
            session={null}
            productGroups={products.map((group) => ({
              name: group.menuName ?? group.name,
              links: group.entries.map((entry) => ({
                label: entry.name,
                href: routes.public.product(entry.slug),
                image: entry.image,
                summary: entry.summary,
              })),
            }))}
            serviceGroups={services.map((group) => ({
              name: group.name,
              links: group.entries.map((entry) => ({
                label: entry.name,
                href: routes.public.service(entry.slug),
                image: entry.image,
                summary: entry.summary,
              })),
            }))}
          />
        </HideOnCheckout>
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <HideOnCheckout>
          <PageCtaSwitch
            industriesNav={industriesNav}
            projectIndustryMap={projectIndustryMap}
            globalCta={
              <Suspense fallback={null}>
                <GlobalCta />
              </Suspense>
            }
          />
          <SiteFooter
            products={products.map((group) => ({
              label: group.name,
              href: `${routes.public.products}#${group.slug}`,
            }))}
            services={services.map((group) => ({
              label: group.name,
              href: `${routes.public.services}#${group.slug}`,
            }))}
            phone={contact.phone}
            email={contact.email}
          />
          <WhatsAppButton phone={contact.phone} />
        </HideOnCheckout>
      </div>
    </SmoothScroll>
  );
}

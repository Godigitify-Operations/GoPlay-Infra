import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TopBar } from "@/components/layout/top-bar";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import {
  CursorFollower,
  ScrollProgress,
  SmoothScroll,
} from "@/components/motion";
import { GlobalCta } from "@/components/shared/global-cta/global-cta";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import {
  getProductGroups,
  getServiceGroups,
} from "@/features/catalogue/queries";
import { getContactDetails, getMenuPromos } from "@/features/content/queries";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
};

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const [products, services, contact, promos] = await Promise.all([
    getProductGroups(),
    getServiceGroups(),
    getContactDetails(),
    getMenuPromos(),
  ]);

  return (
    <SmoothScroll>
      <div
        data-theme="public"
        className={`${inter.className} flex flex-1 flex-col bg-background text-foreground`}
      >
        <ScrollProgress />
        <CursorFollower />
        <TopBar
          phone={contact.phone}
          email={contact.email}
          siteVisit={contact.siteVisit}
        />
        <SiteHeader
          phone={contact.phone}
          email={contact.email}
          promos={promos}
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
        <main className="flex-1">{children}</main>
        <Suspense fallback={null}>
          <GlobalCta />
        </Suspense>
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
      </div>
    </SmoothScroll>
  );
}

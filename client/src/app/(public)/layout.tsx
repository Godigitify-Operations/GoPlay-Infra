import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TopBar } from "@/components/layout/top-bar";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import {
  getProductGroups,
  getServiceGroups,
} from "@/features/catalogue/queries";
import { getContactDetails } from "@/features/content/queries";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
};

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const [products, services, contact] = await Promise.all([
    getProductGroups(),
    getServiceGroups(),
    getContactDetails(),
  ]);

  return (
    <div
      data-theme="public"
      className={`${inter.className} flex flex-1 flex-col bg-background text-foreground`}
    >
      <TopBar
        phone={contact.phone}
        email={contact.email}
        siteVisit={contact.siteVisit}
      />
      <SiteHeader
        productGroups={products.map((group) => ({
          name: group.name,
          links: group.entries.map((entry) => ({
            label: entry.name,
            href: routes.public.product(entry.slug),
          })),
        }))}
        serviceGroups={services.map((group) => ({
          name: group.name,
          links: group.entries.map((entry) => ({
            label: entry.name,
            href: routes.public.service(entry.slug),
          })),
        }))}
      />
      <main className="flex-1">{children}</main>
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
    </div>
  );
}

import type { Metadata } from "next";

import { EmptyState } from "@/components/sections/empty-state";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { pageTitles } from "@/content/en/pages";
import { shopCopy as copy } from "@/content/en/shop";

export const metadata: Metadata = { title: pageTitles.cart };

export default function CartPage() {
  return (
    <>
      <PageHero title={pageTitles.cart} />
      <Section>
        <EmptyState
          title={copy.cartEmptyTitle}
          text={copy.cartEmptyText}
          href={routes.public.shop}
          action={copy.browse}
        />
      </Section>
    </>
  );
}

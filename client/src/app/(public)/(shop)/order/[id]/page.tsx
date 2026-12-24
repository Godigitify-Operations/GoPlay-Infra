import type { Metadata } from "next";

import { EmptyState } from "@/components/sections/empty-state";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { pageTitles } from "@/content/en/pages";
import { shopCopy as copy } from "@/content/en/shop";

export const metadata: Metadata = { title: pageTitles.order };

export default function OrderPage() {
  return (
    <>
      <PageHero title={pageTitles.order} />
      <Section>
        <EmptyState
          title={copy.orderTitle}
          text={copy.orderText}
          href={routes.public.account}
          action={copy.myOrders}
        />
      </Section>
    </>
  );
}

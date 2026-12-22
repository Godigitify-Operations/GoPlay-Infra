import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/layout/section";

export const metadata: Metadata = { title: "Shop", robots: { index: false } };

// TODO(step 5): the online shop (listing, product, cart, checkout, payment).
export default function ShopPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Shop" }]}
        eyebrow="Shop"
        title="Buy online"
        intro="The online shop is being set up. Meanwhile, ask us for a quote and we will share prices."
      />
      <Section>
        <Button asChild size="lg">
          <Link href="/quote">Get a quote</Link>
        </Button>
      </Section>
    </>
  );
}

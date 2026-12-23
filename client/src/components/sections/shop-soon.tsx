import Link from "next/link";

import { Section } from "@/components/layout/section";
import { PageHero } from "@/components/sections/page-hero";
import { Button } from "@/components/ui/button";

/** Stand-in for shop account pages until the shop is built (Part D). */
export function ShopSoon({ title, intro }: { title: string; intro: string }) {
  return (
    <>
      <PageHero crumbs={[{ label: title }]} eyebrow="Shop" title={title} intro={intro} />
      <Section>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/quote">Get a quote</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </Section>
    </>
  );
}

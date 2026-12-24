import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";

import { ButtonLink } from "@/components/sections/button-link";
import { Section } from "@/components/sections/section";
import { catalogueCopy as copy } from "@/content/en/catalogue";
import { getProductItemParams, getProductItems } from "@/features/catalogue/queries";
import { QuoteSection } from "@/features/enquiries/components/quote-section";

export function generateStaticParams() {
  return getProductItemParams();
}

async function findItem({ slug, item }: { slug: string; item: string }) {
  const items = await getProductItems(slug);
  return items.find((entry) => entry.slug === item);
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]/[item]">): Promise<Metadata> {
  const item = await findItem(await params);
  return { title: item?.name };
}

export default async function ProductItemPage({
  params,
}: PageProps<"/products/[slug]/[item]">) {
  const item = await findItem(await params);
  if (!item) notFound();

  return (
    <>
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-2">
          <Image
            src={item.image}
            alt=""
            width={640}
            height={400}
            loading="eager"
            className="w-full rounded-2xl"
          />
          <div className="flex flex-col items-start gap-5">
            <h1 className="text-4xl font-bold tracking-tight">{item.name}</h1>
            <p className="text-lg text-muted-foreground">{item.summary}</p>
            <h2 className="text-xl font-semibold">{copy.featuresTitle}</h2>
            <ul className="list-disc pl-5 text-muted-foreground">
              {item.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <ButtonLink href="#quote">{copy.getQuote}</ButtonLink>
          </div>
        </div>
      </Section>
      <QuoteSection />
    </>
  );
}

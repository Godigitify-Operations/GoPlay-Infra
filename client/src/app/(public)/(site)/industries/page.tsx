import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { ButtonLink } from "@/components/sections/button-link";
import { CtaBand } from "@/components/sections/cta-band";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { routes } from "@/config/routes";
import { industriesCopy, pageTitles } from "@/content/en/pages";
import { getIndustries } from "@/features/industries/queries";

export const metadata: Metadata = { title: pageTitles.industries };

export default async function IndustriesPage() {
  const industries = await getIndustries();

  return (
    <>
      <PageHero title={industriesCopy.heroTitle} text={industriesCopy.heroText} />
      {industries.map((industry, index) => (
        <Section key={industry.slug} id={industry.slug} muted={index % 2 === 1}>
          <div className="grid items-center gap-10 md:grid-cols-2">
            <Image
              src={industry.image}
              alt=""
              width={640}
              height={400}
              className="w-full rounded-2xl"
            />
            <div className="flex flex-col items-start gap-4">
              <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">
                {industry.name}
              </h2>
              <p className="text-lg text-muted-foreground">{industry.need}</p>
              <h3 className="font-semibold">{industriesCopy.servicesLabel}</h3>
              <ul className="flex flex-wrap gap-3">
                {industry.services.map((service) => (
                  <li key={service.slug}>
                    <Link
                      href={routes.public.service(service.slug)}
                      className="flex min-h-11 items-center rounded-full border bg-card px-4 hover:border-primary"
                    >
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <ButtonLink href={routes.public.quote}>{industriesCopy.quote}</ButtonLink>
            </div>
          </div>
        </Section>
      ))}
      <CtaBand />
    </>
  );
}

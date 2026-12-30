import type { Metadata } from "next";

import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { pageTitles } from "@/content/en/pages";
import { photoCredits, photoCreditsCopy } from "@/content/photo-credits";

export const metadata: Metadata = { title: pageTitles.photoCredits };

export default function PhotoCreditsPage() {
  return (
    <>
      <PageHero title={pageTitles.photoCredits} />
      <Section>
        <div className="max-w-3xl space-y-2 text-lg text-muted-foreground">
          <p>{photoCreditsCopy.intro}</p>
          <p>{photoCreditsCopy.changes}</p>
        </div>
        <ul className="grid gap-x-10 gap-y-5 md:grid-cols-2">
          {photoCredits.map((credit) => (
            <li key={credit.slug} className="min-w-0 text-[15px] break-words">
              <p className="font-semibold text-goplay-ink">{credit.title}</p>
              <p className="mt-0.5 text-muted-foreground">
                {photoCreditsCopy.by} {credit.author} ·{" "}
                {credit.licenseUrl ? (
                  <a
                    href={credit.licenseUrl}
                    target="_blank"
                    rel="noopener noreferrer license"
                    className="underline hover:text-goplay-blue"
                  >
                    {credit.license}
                  </a>
                ) : (
                  credit.license
                )}{" "}
                ·{" "}
                <a
                  href={credit.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-goplay-blue"
                >
                  {photoCreditsCopy.source}
                </a>
              </p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

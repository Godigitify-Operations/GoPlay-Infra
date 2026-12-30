import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { RevealSection } from "@/components/motion/reveal-section";
import { DevSampleText } from "@/components/shared/dev-sample-text";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import { StockPhotoTag } from "@/components/shared/stock-photo-tag";
import { routes } from "@/config/routes";
import type { IndustryProject } from "@/lib/api/industries";

import { IndustryLabel } from "./industry-icon";

type DetailProjectsProps = {
  industrySlug: string;
  shortName: string;
  projects: readonly IndustryProject[];
};

export function DetailProjects({
  industrySlug,
  shortName,
  projects,
}: DetailProjectsProps) {
  if (projects.length === 0) return null;

  const shown = projects.slice(0, 3);
  const hasSample = shown.some((p) => p.isSample);

  return (
    <RevealSection
      aria-labelledby="ind-detail-projects-heading"
      className="flex items-center bg-[#F4F6F8] py-16 md:py-20 lg:min-h-[68svh] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>{`${shortName.toUpperCase()} PROJECTS`}</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2
            id="ind-detail-projects-heading"
            data-reveal="heading"
            className="text-[32px] leading-[1.06] font-semibold tracking-[-0.035em] text-goplay-ink sm:text-[42px] lg:text-[48px]"
          >
            Already on
            <br />
            the ground.
          </h2>

          <Link
            href={`${routes.public.projects}?industry=${encodeURIComponent(industrySlug)}`}
            data-reveal="text"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full border-[1.5px] border-goplay-ink bg-white px-5 text-[14px] font-bold text-goplay-ink transition-colors hover:bg-goplay-ink hover:text-white sm:self-auto"
          >
            <span>{`All ${shortName.toLowerCase()} projects`}</span>
            <LuArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        {/* 3 equal cards on desktop; sideways scroll on mobile */}
        <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {shown.map((proj) => (
            <article
              key={proj.slug}
              data-reveal="card"
              className="group w-[280px] shrink-0 snap-start sm:w-auto"
            >
              <Link
                href={routes.public.project(proj.slug)}
                className="block rounded-[22px] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-goplay-blue focus-visible:ring-offset-4"
              >
                <div className="relative h-[240px] w-full overflow-hidden rounded-[22px] bg-[#E6ECF2] lg:h-[290px]">
                  <Image
                    src={proj.image}
                    alt={proj.imageAlt}
                    fill
                    sizes="(max-width: 640px) 280px, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <StockPhotoTag src={proj.image} />
                </div>
                <div className="mt-3.5 flex items-baseline justify-between gap-4">
                  <h3 className="truncate text-[17px] font-bold tracking-[-0.015em] text-goplay-ink transition-colors group-hover:text-goplay-blue">
                    {proj.title}
                  </h3>
                  <span className="shrink-0 text-[13px] font-medium text-[#64748B]">
                    {proj.city}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] text-[#64748B]">{proj.meta}</p>
              </Link>
            </article>
          ))}
        </div>

        {hasSample && (
          <DevSampleText className="mt-5 block text-[12px] text-[#64748B]">
            Sample projects
            <DevTodoChip label="TODO real projects" />
          </DevSampleText>
        )}
      </div>
    </RevealSection>
  );
}

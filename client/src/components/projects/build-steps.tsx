import Image from "next/image";

import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import { StockPhotoTag } from "@/components/shared/stock-photo-tag";
import type { ProjectStep } from "@/lib/api/projects";
import { cn } from "@/lib/utils";

type BuildStepsProps = {
  steps: readonly ProjectStep[];
  durationText?: string | null;
  isSample?: boolean;
};

export function BuildSteps({
  steps,
  durationText,
  isSample,
}: BuildStepsProps) {
  if (steps.length < 2) return null;

  const shown = steps.slice(0, 6);
  const useHorizontalRail = shown.length > 4;

  return (
    <RevealSection
      aria-labelledby="prj-steps-heading"
      className="flex items-center bg-[#F4F6F8] py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>HOW IT WAS BUILT</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="prj-steps-heading"
            data-reveal="heading"
            className="text-[32px] leading-[1.08] font-semibold tracking-[-0.03em] text-goplay-ink lg:text-[44px]"
          >
            {durationText ? (
              <>
                {durationText},
                <br />
                start to finish.
              </>
            ) : (
              <>
                Start
                <br />
                to finish.
              </>
            )}
          </h2>
          <p
            data-reveal="text"
            className="max-w-[360px] text-[15.5px] leading-[1.6] text-[#5E6E82]"
          >
            What happened on site, from the first visit to handover day.
            {isSample && <DevTodoChip label="TODO content" />}
          </p>
        </div>

        <div
          className={cn(
            "mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] lg:mt-12 [&::-webkit-scrollbar]:hidden",
            !useHorizontalRail && "sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4",
          )}
        >
          {shown.map((step, idx) => (
            <article
              key={`${step.timeLabel}-${step.title}`}
              data-reveal="card"
              className={cn(
                "group shrink-0 snap-start",
                useHorizontalRail
                  ? "w-[260px] lg:w-[300px]"
                  : "w-[260px] sm:w-auto",
              )}
            >
              <div className="relative h-[210px] w-full overflow-hidden rounded-[22px] bg-goplay-ink sm:h-[240px] lg:h-[260px]">
                <Image
                  src={step.photo}
                  alt={step.photoAlt}
                  fill
                  sizes="(max-width: 640px) 260px, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1626]/80 via-[#0B1626]/12 to-transparent"
                />
                <StockPhotoTag
                  src={step.photo}
                  className="top-4 right-3 bottom-auto"
                />
                <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-goplay-ink shadow-sm">
                  {step.timeLabel}
                </span>
                <span className="absolute bottom-4 left-5 text-[38px] leading-none font-semibold tracking-[-0.035em] text-white tabular-nums lg:text-[44px]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-4 text-[19px] font-semibold tracking-[-0.02em] text-goplay-ink">
                {step.title}
              </h3>
              <p className="mt-1 text-[14.5px] leading-[1.55] text-[#5E6E82]">
                {step.line}
              </p>
            </article>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}

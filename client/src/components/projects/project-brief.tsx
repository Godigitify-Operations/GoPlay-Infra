import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import type { ProjectBriefPoint } from "@/lib/api/projects";
import { cn } from "@/lib/utils";

type ProjectBriefProps = {
  briefSummary?: string | null;
  brief: readonly ProjectBriefPoint[];
  isSample?: boolean;
};

export function ProjectBrief({
  briefSummary,
  brief,
  isSample,
}: ProjectBriefProps) {
  if (!briefSummary && brief.length === 0) return null;

  const shown = brief.slice(0, 4);

  return (
    <RevealSection
      aria-labelledby="prj-brief-heading"
      className="flex items-center bg-white py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>THE BRIEF</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="prj-brief-heading"
            data-reveal="heading"
            className="text-[32px] leading-[1.08] font-semibold tracking-[-0.03em] text-goplay-ink lg:text-[44px]"
          >
            What they
            <br />
            asked for.
          </h2>

          {briefSummary && (
            <p
              data-reveal="text"
              className="max-w-[440px] text-[15.5px] leading-[1.6] text-[#5E6E82]"
            >
              {briefSummary}
              {isSample && <DevTodoChip label="TODO content" />}
            </p>
          )}
        </div>

        {shown.length > 0 && (
          <div
            className={cn(
              "mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-14 lg:gap-10",
              shown.length === 2
                ? "lg:grid-cols-2"
                : shown.length === 3
                  ? "lg:grid-cols-3"
                  : "lg:grid-cols-4",
            )}
          >
            {shown.map((point, idx) => (
              <div
                key={point.title}
                data-reveal="card"
                className="flex flex-col border-b border-[#DCE2E8] pb-8"
              >
                <span className="text-[36px] leading-none font-semibold tracking-[-0.035em] text-goplay-blue tabular-nums lg:text-[44px]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-5 text-[21px] font-semibold tracking-[-0.02em] text-goplay-ink lg:text-[23px]">
                  {point.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.58] text-[#5E6E82]">
                  {point.line}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </RevealSection>
  );
}

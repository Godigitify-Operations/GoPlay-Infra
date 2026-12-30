import { RevealSection } from "@/components/motion/reveal-section";
import type { IndustryNeed } from "@/lib/api/industries";

import { IndustryLabel } from "./industry-icon";

type DetailNeedsProps = {
  shortName: string;
  heroSub?: string;
  needs: readonly IndustryNeed[];
};

export function DetailNeeds({ shortName, heroSub, needs }: DetailNeedsProps) {
  if (needs.length === 0) return null;

  const shown = needs.slice(0, 4);
  const headingLine1 = shown.length === 4 ? "Four things," : "What matters";
  const headingLine2 = shown.length === 4 ? "always." : "most here.";

  return (
    <RevealSection
      aria-labelledby="ind-detail-needs-heading"
      className="flex items-center bg-white py-16 md:py-20 lg:min-h-[60svh] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>{`WHAT ${shortName.toUpperCase()} NEED`}</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="ind-detail-needs-heading"
            data-reveal="heading"
            className="text-[32px] leading-[1.06] font-semibold tracking-[-0.035em] text-goplay-ink sm:text-[42px] lg:text-[48px]"
          >
            {headingLine1}
            <br />
            {headingLine2}
          </h2>

          {heroSub && (
            <p
              data-reveal="text"
              className="max-w-[400px] text-[15.5px] leading-[1.6] text-[#5E6E82]"
            >
              {heroSub}
            </p>
          )}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-10">
          {shown.map((need, idx) => (
            <div
              key={need.title}
              data-reveal="card"
              className="flex flex-col border-b border-[#DCE2E8] pb-8"
            >
              <span className="text-[40px] leading-none font-semibold tracking-[-0.04em] text-goplay-blue tabular-nums lg:text-[56px]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-5 text-[21px] font-semibold tracking-[-0.02em] text-goplay-ink lg:text-[23px]">
                {need.title}
              </h3>
              <p className="mt-2 text-[15px] leading-[1.58] text-[#5E6E82]">
                {need.line}
              </p>
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}

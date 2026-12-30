"use client";

import { useRef } from "react";

import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import {
  BeforeAfter,
  runBeforeAfterNudge,
  type BeforeAfterHandle,
} from "@/components/shared/before-after";
import { photoCreditsCopy, stockPhotoBase } from "@/content/photo-credits";

type ProjectBeforeAfterProps = {
  before: string;
  beforeAlt?: string | null;
  after: string;
  afterAlt: string;
};

export function ProjectBeforeAfter({
  before,
  beforeAlt,
  after,
  afterAlt,
}: ProjectBeforeAfterProps) {
  const sliderRef = useRef<BeforeAfterHandle>(null);

  return (
    <RevealSection
      aria-labelledby="prj-ba-heading"
      afterReveal={() => {
        runBeforeAfterNudge(sliderRef.current, 52);
      }}
      className="bg-white py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>BEFORE AND AFTER</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="prj-ba-heading"
            data-reveal="heading"
            className="text-[32px] leading-[1.08] font-semibold tracking-[-0.03em] text-goplay-ink lg:text-[44px]"
          >
            Same ground.
            <br />
            New life.
          </h2>
          <p
            data-reveal="text"
            className="max-w-[380px] text-[15.5px] leading-[1.6] text-[#5E6E82]"
          >
            Drag the handle to compare the site before work started and the
            finished ground.
          </p>
        </div>

        <div
          data-reveal="card"
          className="mt-8 h-[320px] w-full overflow-hidden rounded-[24px] bg-goplay-ink sm:h-[440px] lg:h-[520px] lg:rounded-[28px]"
        >
          <BeforeAfter
            ref={sliderRef}
            before={before}
            after={after}
            altBefore={beforeAlt || "Site before construction"}
            altAfter={afterAlt}
            beforeLabel="BEFORE"
            afterLabel="AFTER"
            start={52}
            step={5}
            ariaLabel="Compare before and after"
          />
        </div>
        <p className="mt-3 text-[12.5px] text-[#64748B]">
          {before.startsWith(stockPhotoBase)
            ? photoCreditsCopy.editedNote
            : "Shown only when we have a before photo from the same angle as the after photo."}
        </p>
      </div>
    </RevealSection>
  );
}

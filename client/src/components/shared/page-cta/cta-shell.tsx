import type { ReactNode } from "react";

import { RevealSection } from "@/components/motion/reveal-section";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import { cn } from "@/lib/utils";

type CtaShellProps = {
  id?: string;
  tintClass: string;
  accentColor: string;
  eyebrow: string;
  headingLine1: string;
  headingLine2: string;
  line: string;
  pickers: ReactNode;
  actions: ReactNode;
  extraLink?: ReactNode;
  preview: ReactNode;
  note: string;
  showPromises?: boolean;
};

export function CtaShell({
  id,
  tintClass,
  accentColor,
  eyebrow,
  headingLine1,
  headingLine2,
  line,
  pickers,
  actions,
  extraLink,
  preview,
  note,
  showPromises = true,
}: CtaShellProps) {
  return (
    <RevealSection
      id={id}
      aria-labelledby={id ? `${id}-heading` : undefined}
      className="bg-white pt-5 pb-14 lg:pb-20"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <div
          className={cn(
            "grid grid-cols-1 gap-8 rounded-[28px] p-6 sm:p-8 lg:grid-cols-[minmax(0,560px)_1fr] lg:items-center lg:gap-12 lg:rounded-[36px] lg:p-12",
            tintClass,
          )}
        >
          {/* Left column */}
          <div>
            <p
              data-reveal="eyebrow"
              className="inline-flex items-center gap-2.5 text-[12px] font-bold tracking-[0.16em] uppercase"
              style={{ color: accentColor }}
            >
              <span
                aria-hidden="true"
                className="size-2 shrink-0"
                style={{ backgroundColor: accentColor }}
              />
              <span>{eyebrow}</span>
            </p>

            <h2
              id={id ? `${id}-heading` : undefined}
              data-reveal="heading"
              className="mt-4 text-[34px] leading-[1.02] font-bold tracking-[-0.04em] sm:text-[46px] lg:text-[54px]"
            >
              <span className="block text-goplay-ink">{headingLine1}</span>
              <span className="block" style={{ color: accentColor }}>
                {headingLine2}
              </span>
            </h2>

            <p
              data-reveal="text"
              className="mt-4 max-w-[460px] text-[15.5px] leading-[1.55] text-[#4A5B73]"
            >
              {line}
            </p>

            <div data-reveal="card" className="mt-6">
              {pickers}
            </div>

            <div
              data-reveal="cta"
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              {actions}
            </div>

            {extraLink && (
              <div data-reveal="text" className="mt-4">
                {extraLink}
              </div>
            )}
          </div>

          {/* Right column: live preview panel */}
          <div data-reveal="image">{preview}</div>
        </div>

        {/* Honest note row under the card */}
        <div className="mt-4 flex flex-col justify-between gap-2 px-1 text-[12.5px] text-[#64748B] sm:flex-row sm:items-center">
          <p>{note}</p>
          {showPromises && (
            <div className="flex flex-wrap items-center gap-4 font-semibold text-goplay-ink">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-goplay-green"
                />
                <span>Free site visit</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-goplay-green"
                />
                <span>Written quote</span>
                <DevTodoChip label="TODO confirm" />
              </span>
            </div>
          )}
        </div>
      </div>
    </RevealSection>
  );
}

"use client";

import { contactNextSteps } from "@/content/contact";

export function ContactNextSteps() {
  return (
    <section
      data-section="05"
      data-name="What happens next"
      data-theme="light"
      className="bg-[#F5F7FA] py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        <div data-ct-next-head className="text-center">
          <p className="text-[11.5px] font-bold tracking-[0.14em] text-[#4A5B73] uppercase">
            After you write
          </p>
          <h2 className="mt-2 text-[28px] leading-[1.08] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[36px] lg:text-[40px]">
            What happens next.
          </h2>
        </div>

        <div className="relative mt-10 grid grid-cols-1 gap-8 lg:mt-12 lg:grid-cols-3 lg:gap-10">
          {/* Dashed horizontal connector + ink fill + rolling yellow ball (desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[22px] right-[16.66%] left-[16.66%] hidden lg:block"
          >
            <div className="h-[2px] w-full border-t-2 border-dashed border-[#CBD5E1]" />
            <div
              data-ct-step-fill
              className="absolute inset-x-0 top-0 h-[2px] bg-[#142438]"
            />
            <span
              data-ct-step-ball
              className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#142438] bg-[#FFCC0D] shadow-sm"
            />
          </div>

          {contactNextSteps.map((step) => (
            <div
              key={step.num}
              className="relative flex items-start gap-4 text-left lg:flex-col lg:items-center lg:gap-0 lg:text-center"
            >
              <span
                data-ct-step-circle
                className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-[#142438] bg-white text-[15px] font-extrabold text-[#142438] tabular-nums"
              >
                {step.num}
              </span>
              <div data-ct-step-text className="lg:mt-5">
                <h3 className="text-[18px] font-extrabold text-[#142438]">
                  {step.title}
                </h3>
                <p className="mt-1.5 max-w-[300px] text-[14px] leading-[1.52] text-[#4A5B73]">
                  {step.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

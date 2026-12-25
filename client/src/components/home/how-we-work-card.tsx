"use client";

import Image from "next/image";
import { LuUser } from "react-icons/lu";

import { whyGoplay } from "@/content/home";

export function HowWeWorkCard() {
  return (
    <article
      data-card
      className="relative flex h-auto flex-col overflow-hidden rounded-[22px] bg-[#142438] p-5 text-white shadow-[0_1px_2px_rgba(20,36,56,0.06)] will-change-transform md:col-span-6 md:rounded-[24px] md:p-6 lg:col-span-5 lg:row-span-2 lg:h-[586px]"
    >
      {/* Faded team photo at 7% luminosity */}
      <div
        data-card-bg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Image
          src={whyGoplay.teamPhoto}
          alt=""
          fill
          loading="lazy"
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-cover opacity-[0.07] mix-blend-luminosity will-change-transform"
        />
      </div>

      {/* Light sweep on desktop hover */}
      <div
        data-sweep
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[40%] -skew-x-[20deg]"
        style={{
          transform: "translateX(-140%) skewX(-20deg)",
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)",
        }}
      />

      <div className="relative z-10 flex h-full flex-col">
        <p className="text-[12px] font-semibold tracking-[0.14em] text-[#9FB3C8] uppercase">
          How we work
        </p>
        <h3 className="mt-1.5 text-[22px] leading-[1.2] font-semibold tracking-[-0.02em] text-white md:text-[24px]">
          Five steps, one team
        </h3>

        {/* 5 steps with vertical progress rail & travelling Sun Yellow ball */}
        <div className="relative mt-4 flex-1">
          {/* Vertical track behind circles */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[22px] bottom-[22px] left-[27px] w-[2px] bg-[#24405E]"
          >
            <span
              data-rail-fill
              className="block h-full w-full origin-top bg-[#1B9800] will-change-transform"
            />
            <span
              data-rail-ball
              className="absolute top-0 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFCC0D] shadow-[0_0_12px_4px_rgba(255,204,13,0.45)] will-change-transform"
            />
          </div>

          <ol className="relative z-10 flex flex-col gap-1">
            {whyGoplay.steps.map((step, idx) => (
              <li
                key={step.title}
                data-step
                data-state="done"
                className="flex items-start gap-3.5 rounded-[12px] px-3 py-2.5"
              >
                <span className="step-num mt-0.5 flex size-[30px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold">
                  {idx + 1}
                </span>
                <div>
                  <h4 className="text-[15px] leading-snug font-semibold text-white md:text-[16px]">
                    {step.title}
                  </h4>
                  <p className="mt-0.5 text-[13px] leading-[1.4] text-[#B8C7D6] md:text-[14px]">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Footer project manager line */}
        <div className="mt-3 flex items-center gap-3 border-t border-white/12 pt-3.5">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/10 text-white"
          >
            <LuUser className="size-4" />
          </span>
          <p className="text-[13px] leading-snug text-[#DCE6F0] md:text-[14px]">
            {whyGoplay.manager}
          </p>
        </div>
      </div>
    </article>
  );
}

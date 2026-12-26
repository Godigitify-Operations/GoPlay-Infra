"use client";

import { whyGoplay } from "@/content/home";

import { BentoCard } from "../shared/across-india/bento-card";

export function HandoverCard() {
  const { handover } = whyGoplay;

  return (
    <BentoCard className="h-[310px] md:col-span-3 md:h-[295px] lg:col-span-4 lg:h-[285px]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#3A5B74] uppercase">
          {handover.eyebrow}
        </p>
        <span className="rounded-full bg-[#E8F5E3] px-2.5 py-0.5 text-[11px] font-semibold text-[#1B9800]">
          {handover.chip}
        </span>
      </div>

      <h3 className="mt-2 max-w-[24ch] text-[19px] leading-[1.2] font-semibold tracking-[-0.02em] text-[#142438]">
        {handover.title}
      </h3>

      <ul className="mt-3 flex flex-col">
        {handover.checks.map((item) => (
          <li
            key={item}
            className="flex items-center gap-2.5 border-b border-dashed border-[#DDE6EB] py-1.5 text-[13.5px] text-[#142438] last:border-b-0"
          >
            <span
              data-check-box
              aria-hidden="true"
              className="grid size-[19px] shrink-0 place-items-center rounded-[5px] border border-[#1B9800] bg-[#1B9800]"
            >
              <svg viewBox="0 0 16 16" className="size-3" fill="none">
                <path
                  data-check-tick
                  d="M3.5 8.5 L6.5 11.5 L12.5 4.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      {/* Rotated green HANDED OVER stamp */}
      <span
        data-stamp
        aria-hidden="true"
        className="pointer-events-none absolute right-1 bottom-0 inline-block -rotate-[14deg] rounded-[8px] border-[2px] border-[#1B9800] bg-white/95 px-2.5 py-1 text-[11px] font-bold tracking-[0.08em] text-[#1B9800] uppercase will-change-transform"
      >
        {handover.stamp}
      </span>
    </BentoCard>
  );
}

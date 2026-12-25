"use client";

import { LuMapPin } from "react-icons/lu";

type CityMarqueeProps = {
  cities: readonly string[];
};

export function CityMarquee({ cities }: CityMarqueeProps) {
  const half = Math.ceil(cities.length / 2);
  const rowOne = cities.slice(0, half);
  const rowTwo = cities.slice(half);

  const rowOneLoop = [...rowOne, ...rowOne, ...rowOne, ...rowOne];
  const rowTwoLoop = [...rowTwo, ...rowTwo, ...rowTwo, ...rowTwo];

  return (
    <div
      className="relative -mx-5 mt-auto space-y-2 overflow-hidden pt-3"
      style={{
        maskImage:
          "linear-gradient(90deg, transparent 0%, black 12%, black 88%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent 0%, black 12%, black 88%, transparent 100%)",
      }}
      aria-label={`Cities served including ${cities.join(", ")}`}
    >
      {/* Row 1: scrolls left forever */}
      <div className="flex w-max items-center gap-2.5 will-change-transform" data-marquee="left">
        {rowOneLoop.map((city, idx) => (
          <span
            key={`r1-${city}-${idx}`}
            aria-hidden={idx >= rowOne.length}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DDE6EB] bg-white px-3.5 py-1.5 text-[14px] font-medium whitespace-nowrap text-[#142438] shadow-[0_1px_2px_rgba(20,36,56,0.03)]"
          >
            <LuMapPin aria-hidden className="size-3.5 stroke-[#3A5B74]" />
            <span>{city}</span>
          </span>
        ))}
      </div>

      {/* Row 2: scrolls right forever */}
      <div className="flex w-max items-center gap-2.5 will-change-transform" data-marquee="right">
        {rowTwoLoop.map((city, idx) => (
          <span
            key={`r2-${city}-${idx}`}
            aria-hidden={idx >= rowTwo.length}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DDE6EB] bg-white px-3.5 py-1.5 text-[14px] font-medium whitespace-nowrap text-[#142438] shadow-[0_1px_2px_rgba(20,36,56,0.03)]"
          >
            <LuMapPin aria-hidden className="size-3.5 stroke-[#3A5B74]" />
            <span>{city}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

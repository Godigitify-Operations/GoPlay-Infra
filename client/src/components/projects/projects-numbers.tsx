"use client";

import { useEffect, useRef, useState } from "react";

import { RevealSection } from "@/components/motion/reveal-section";

type ProjectsNumbersProps = {
  stats: {
    projects: number;
    cities: number;
    sports: number;
    surfaces: number;
  };
};

function CountUpValue({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(target);
  const ranRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || ranRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || ranRef.current) return;
        ranRef.current = true;
        io.disconnect();

        const start = performance.now();
        const duration = 900;
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setValue(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(tick);
          else setValue(target);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [target]);

  return (
    <span ref={ref} className="tabular-nums">
      {String(value).padStart(2, "0")}
    </span>
  );
}

export function ProjectsNumbers({ stats }: ProjectsNumbersProps) {
  if (stats.projects < 3) return null;

  const items = [
    { value: stats.projects, label: "Projects handed over" },
    { value: stats.cities, label: "Cities across India" },
    { value: stats.sports, label: "Sports played on them" },
    { value: stats.surfaces, label: "Kinds of surface" },
  ];

  return (
    <RevealSection
      aria-label="Project numbers"
      className="border-b border-[#DCE2E8] bg-white py-10 md:py-12"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <div className="grid grid-cols-2 gap-y-8 md:grid-cols-4 md:divide-x md:divide-[#DCE2E8]">
          {items.map((item, idx) => (
            <div
              key={item.label}
              data-reveal="card"
              className={idx === 0 ? "md:pr-8" : "md:px-8"}
            >
              <p className="text-[38px] leading-none font-bold tracking-[-0.035em] text-goplay-ink sm:text-[48px] lg:text-[54px]">
                <CountUpValue target={item.value} />
              </p>
              <p className="mt-2.5 text-[14px] font-medium text-[#5E6E82]">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}

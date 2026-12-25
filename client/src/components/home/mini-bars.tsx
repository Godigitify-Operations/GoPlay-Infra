"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

type MiniBarsProps = {
  values: readonly number[];
  caption?: string;
  linkHref?: string;
  linkLabel?: string;
};

export function MiniBars({
  values,
  caption = "Last 12 months",
  linkHref,
  linkLabel = "View work",
}: MiniBarsProps) {
  const max = Math.max(...values, 1);

  return (
    <div className="mt-auto pt-3">
      <div aria-hidden="true" className="flex h-[52px] items-end gap-[6px]">
        {values.map((v, idx) => {
          const pct = Math.max(16, Math.round((v / max) * 100));
          const isLast = idx === values.length - 1;
          return (
            <span
              key={idx}
              data-bar
              className="block w-[12px] rounded-[5px] will-change-transform"
              style={{
                height: `${pct}%`,
                backgroundColor: isLast ? "#0033B8" : "#1B9800",
                transformOrigin: "50% 100%",
              }}
            />
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <p className="text-[12px] font-medium text-[#3A5B74]">{caption}</p>
        {linkHref && (
          <Link
            href={linkHref}
            className="group inline-flex items-center gap-1 text-[13px] font-semibold text-[#0033B8] hover:underline"
          >
            <span>{linkLabel}</span>
            <LuArrowRight
              aria-hidden
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        )}
      </div>
    </div>
  );
}

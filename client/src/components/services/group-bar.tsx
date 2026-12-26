"use client";

import { useEffect, useRef, useState } from "react";

import {
  serviceGroupConfigs,
  totalServiceCount,
  type ServiceGroupKey,
} from "@/content/services";
import { cn } from "@/lib/utils";

type ServicesGroupBarProps = {
  activeTab: ServiceGroupKey | "all";
  onSelectTab: (key: ServiceGroupKey | "all") => void;
  railProgress: number; // 0..1 across catalog blocks
};

export function ServicesGroupBar({
  activeTab,
  onSelectTab,
  railProgress,
}: ServicesGroupBarProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        setStuck(!entries[0].isIntersecting);
      },
      { threshold: 0 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />

      <div
        className={cn(
          "sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter,padding] duration-300",
          stuck
            ? "border-b border-[#E1E5E0]/80 bg-white/88 shadow-[0_12px_32px_rgba(11,22,38,0.08)] backdrop-blur-[14px]"
            : "bg-[#F5F6F3] py-2",
        )}
      >
        <div className="mx-auto max-w-[1328px] px-4 md:px-10 lg:px-14">
          <div
            className={cn(
              "transition-all duration-300",
              stuck
                ? "py-2.5"
                : "rounded-[20px] border border-[#E3E7E2] bg-white px-4 py-3 shadow-[0_10px_28px_rgba(11,22,38,0.04)] lg:px-5 lg:py-3",
            )}
          >
            {/* Group navigation tabs (NO filters, NO counts) */}
            <nav
              aria-label="Service groups"
              className="flex min-w-0 snap-x snap-mandatory items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] lg:gap-2 [&::-webkit-scrollbar]:hidden"
            >
              <a
                href="#services-catalog"
                aria-current={activeTab === "all" ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectTab("all");
                }}
                className={cn(
                  "inline-flex shrink-0 snap-start items-center rounded-full px-4 py-2 text-[13.5px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                  activeTab === "all"
                    ? "bg-[#142438] text-white"
                    : "text-[#142438] hover:bg-[#F3F5F2]",
                )}
              >
                All services
              </a>

              {serviceGroupConfigs.map((group) => {
                const isActive = activeTab === group.key;
                return (
                  <a
                    key={group.key}
                    href={`#group-${group.key}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectTab(group.key);
                    }}
                    className={cn(
                      "inline-flex shrink-0 snap-start items-center gap-2 rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                      isActive
                        ? "bg-[#142438] text-white"
                        : "text-[#142438] hover:bg-[#F3F5F2]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: group.dot }}
                    />
                    <span className="lg:hidden">{group.shortName}</span>
                    <span className="hidden lg:inline">{group.name}</span>
                  </a>
                );
              })}
            </nav>

            {/* 5-colour proportional segmented rail (7 : 4 : 4 : 1 : 2) */}
            <div
              aria-hidden="true"
              className="mt-2.5 flex h-[3px] w-full gap-[3px] lg:h-[4px]"
            >
              {serviceGroupConfigs.map((group, idx) => {
                const prevSum = serviceGroupConfigs
                  .slice(0, idx)
                  .reduce((sum, g) => sum + g.services.length, 0);
                const start = prevSum / totalServiceCount;
                const span = group.services.length / totalServiceCount;
                const localFill = Math.max(
                  0,
                  Math.min(1, (railProgress - start) / span),
                );
                return (
                  <span
                    key={group.key}
                    className="h-full overflow-hidden rounded-full bg-[#ECEFED]"
                    style={{ flexGrow: group.services.length }}
                  >
                    <span
                      className="block h-full w-full origin-left rounded-full"
                      style={{
                        backgroundColor: group.dot,
                        transform: `scaleX(${localFill})`,
                      }}
                    />
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

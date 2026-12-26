"use client";

import { useEffect, useRef, useState } from "react";
import {
  LuCheck,
  LuChevronDown,
  LuMapPin,
  LuSearch,
  LuSlidersHorizontal,
} from "react-icons/lu";

import {
  placeOptions,
  productGroupConfigs,
  type Place,
  type ProductGroupKey,
} from "@/content/products";
import {
  hasActiveFilters,
  type ProductFilterState,
} from "@/lib/products-filter";
import { cn } from "@/lib/utils";

type GroupBarProps = {
  activeTab: "all" | ProductGroupKey;
  emptyGroups: ReadonlySet<ProductGroupKey>;
  segmentProgress: Record<ProductGroupKey, number>;
  filter: ProductFilterState;
  showFilters: boolean;
  onSelectTab: (key: "all" | ProductGroupKey) => void;
  onFilterChange: (next: ProductFilterState) => void;
  onClearFilters: () => void;
  onOpenMobileFilters: () => void;
};

/**
 * Sticky Products group bar (tabs + 5-colour proportional rail + filters).
 * Rule: NO product counts anywhere in this bar.
 */
export function GroupBar({
  activeTab,
  emptyGroups,
  segmentProgress,
  filter,
  showFilters,
  onSelectTab,
  onFilterChange,
  onClearFilters,
  onOpenMobileFilters,
}: GroupBarProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const whereRef = useRef<HTMLDivElement>(null);

  const [stuck, setStuck] = useState(false);
  const [whereOpen, setWhereOpen] = useState(false);
  const [stuckFiltersOpen, setStuckFiltersOpen] = useState(false);

  const activeFilter = hasActiveFilters(filter);

  // Detect sticky transition cleanly with IntersectionObserver sentinel.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const isStuck = !entries[0]?.isIntersecting;
        setStuck(isStuck);
        if (!isStuck) setStuckFiltersOpen(false);
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Close Where dropdown on outside click or Esc.
  useEffect(() => {
    if (!whereOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!whereRef.current?.contains(e.target as Node)) setWhereOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWhereOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [whereOpen]);

  const togglePlace = (place: Place) => {
    const exists = filter.places.includes(place);
    const places = exists
      ? filter.places.filter((p) => p !== place)
      : [...filter.places, place];
    onFilterChange({ ...filter, places });
  };

  const whereSummary =
    filter.places.length === 0
      ? "Anywhere"
      : filter.places.length === 1
        ? placeOptions.find((o) => o.value === filter.places[0])?.label ??
          "Selected"
        : `${filter.places.length} places`;

  const focusHeroSearch = () => {
    const input = document.querySelector<HTMLInputElement>(
      'input[aria-label="Search products"]',
    );
    if (input) {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => input.focus(), 260);
    }
  };

  const totalProducts = productGroupConfigs.reduce(
    (sum, g) => sum + g.products.length,
    0,
  );

  const filterControls = showFilters ? (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Where dropdown */}
        <div ref={whereRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={whereOpen}
            onClick={() => setWhereOpen((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#DDE2DC] bg-white px-3.5 text-[13px] font-semibold text-[#142438] transition-colors hover:border-[#0033B8]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8]"
          >
            <LuMapPin className="h-3.5 w-3.5 text-[#5A6B80]" aria-hidden="true" />
            <span className="text-[#5A6B80]">Where:</span>
            <span className="text-[#0033B8]">{whereSummary}</span>
            <LuChevronDown className="h-3.5 w-3.5 text-[#5A6B80]" aria-hidden="true" />
          </button>

          {whereOpen ? (
            <div
              role="menu"
              aria-label="Where will it go"
              className="animate-in fade-in-0 slide-in-from-top-1 duration-150 absolute left-0 top-[calc(100%+6px)] z-50 w-52 rounded-[16px] border border-[#E1E5E0] bg-white p-1.5 shadow-[0_18px_40px_rgba(11,22,38,0.14)]"
            >
              {placeOptions.map((opt) => {
                const checked = filter.places.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={checked}
                    onClick={() => togglePlace(opt.value)}
                    className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13.5px] font-medium text-[#142438] hover:bg-[#F5F6F3]"
                  >
                    <span>{opt.label}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex h-4 w-4 items-center justify-center rounded-[5px] border",
                        checked
                          ? "border-[#0033B8] bg-[#0033B8] text-white"
                          : "border-[#CBD3DC]",
                      )}
                    >
                      {checked ? <LuCheck className="h-3 w-3" strokeWidth={3} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Indoor / Outdoor segmented toggle */}
        <div
          role="group"
          aria-label="Indoor or outdoor"
          className="inline-flex h-9 items-center rounded-full bg-[#F1F3F0] p-0.5"
        >
          {(
            [
              { value: "all", label: "All" },
              { value: "outdoor", label: "Outdoor" },
              { value: "indoor", label: "Indoor" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={filter.setting === opt.value}
              onClick={() => onFilterChange({ ...filter, setting: opt.value })}
              className={cn(
                "h-8 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors",
                filter.setting === opt.value
                  ? "bg-white text-[#142438] shadow-xs"
                  : "text-[#5A6B80] hover:text-[#142438]",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* How to buy segmented toggle */}
        <div
          role="group"
          aria-label="How to buy"
          className="inline-flex h-9 items-center rounded-full bg-[#F1F3F0] p-0.5"
        >
          {(
            [
              { value: "any", label: "Any" },
              { value: "online", label: "Buy online" },
              { value: "quote", label: "Get a quote" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              aria-pressed={filter.buy === opt.value}
              onClick={() => onFilterChange({ ...filter, buy: opt.value })}
              className={cn(
                "h-8 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors",
                filter.buy === opt.value
                  ? "bg-white text-[#142438] shadow-xs"
                  : "text-[#5A6B80] hover:text-[#142438]",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clear link */}
      {activeFilter ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="text-[13px] font-bold text-[#0033B8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8]"
        >
          Clear
        </button>
      ) : null}
    </div>
  ) : null;

  return (
    <>
      {/* Sentinel watched to toggle stuck state without jump */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />

      <div
        className={cn(
          "sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter,padding] duration-300",
          stuck
            ? "border-b border-[#E1E5E0]/80 bg-white/88 shadow-[0_12px_32px_rgba(11,22,38,0.08)] backdrop-blur-[14px]"
            : "bg-[#F5F6F3] py-2",
        )}
      >
        <div
          className={cn(
            "mx-auto max-w-[1328px] transition-all duration-300",
            stuck ? "px-4 md:px-10 lg:px-14" : "px-4 md:px-10 lg:px-14",
          )}
        >
          <div
            className={cn(
              "transition-all duration-300",
              stuck
                ? "py-2.5"
                : "rounded-[22px] border border-[#E3E7E2] bg-white px-4 py-3 shadow-[0_10px_28px_rgba(11,22,38,0.04)] lg:px-5 lg:py-3.5",
            )}
          >
            {/* Row 1: Group navigation tabs */}
            <div className="flex items-center justify-between gap-3">
              <nav
                aria-label="Product groups"
                className="flex min-w-0 flex-1 snap-x snap-mandatory items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-2"
              >
                <a
                  href="#products-catalog"
                  aria-current={activeTab === "all" ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectTab("all");
                  }}
                  className={cn(
                    "inline-flex h-9 shrink-0 snap-start items-center rounded-full px-3.5 text-[13px] font-bold whitespace-nowrap transition-colors sm:h-10 sm:px-4 sm:text-[13.5px]",
                    activeTab === "all"
                      ? "bg-[#142438] text-white"
                      : "text-[#142438] hover:bg-[#F3F4F1]",
                  )}
                >
                  <span className={stuck ? "inline" : "inline lg:hidden"}>All</span>
                  <span className={stuck ? "hidden" : "hidden lg:inline"}>All products</span>
                </a>

                {productGroupConfigs.map((group) => {
                  const isActive = activeTab === group.key;
                  const isEmpty = emptyGroups.has(group.key);
                  return (
                    <a
                      key={group.key}
                      href={`#${group.key}`}
                      aria-current={isActive ? "true" : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectTab(group.key);
                      }}
                      className={cn(
                        "inline-flex h-9 shrink-0 snap-start items-center gap-2 rounded-full px-3 text-[13px] font-semibold whitespace-nowrap transition-colors sm:h-10 sm:px-3.5 sm:text-[13.5px]",
                        isActive
                          ? "bg-[#142438] text-white"
                          : "text-[#142438] hover:bg-[#F3F4F1]",
                        isEmpty && !isActive ? "opacity-40" : "",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-2 w-2 rounded-full",
                          isActive ? "ring-2 ring-white/80" : "",
                        )}
                        style={{ backgroundColor: group.dot }}
                      />
                      <span className={stuck ? "inline" : "inline lg:hidden"}>
                        {group.shortName}
                      </span>
                      <span className={stuck ? "hidden" : "hidden lg:inline"}>
                        {group.name}
                      </span>
                    </a>
                  );
                })}
              </nav>

              {/* Desktop stuck Search + Filters buttons (Search sits left of Filters) */}
              {stuck ? (
                <div className="hidden shrink-0 items-center gap-2 lg:flex">
                  <button
                    type="button"
                    aria-label="Search products"
                    onClick={focusHeroSearch}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#DDE2DC] bg-white text-[#142438] transition-colors hover:border-[#0033B8] hover:text-[#0033B8]"
                  >
                    <LuSearch className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {showFilters ? (
                    <button
                      type="button"
                      aria-expanded={stuckFiltersOpen}
                      onClick={() => setStuckFiltersOpen((v) => !v)}
                      className="relative inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-[#DDE2DC] bg-white px-4 text-[13px] font-bold text-[#142438] transition-colors hover:border-[#142438]"
                    >
                      <LuSlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Filters</span>
                      {activeFilter ? (
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-[#FFCC0D] ring-2 ring-white"
                        />
                      ) : null}
                    </button>
                  ) : null}
                </div>
              ) : null}

              {/* Mobile dark filter button (yellow dot when active, NO count) */}
              {showFilters ? (
                <button
                  type="button"
                  aria-label="Open filters"
                  onClick={onOpenMobileFilters}
                  className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#142438] text-white lg:hidden"
                >
                  <LuSlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  {activeFilter ? (
                    <span
                      aria-hidden="true"
                      className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-[#FFCC0D] ring-2 ring-white"
                    />
                  ) : null}
                </button>
              ) : null}
            </div>

            {/* 5-colour proportional segmented rail (16:3:3:2:2, NO numbers) */}
            <div
              aria-hidden="true"
              className="mt-2.5 flex h-[3px] w-full gap-[3px] lg:h-[4px]"
            >
              {productGroupConfigs.map((group) => {
                const pct = (group.products.length / totalProducts) * 100;
                const fill = emptyGroups.has(group.key)
                  ? 0
                  : Math.max(0, Math.min(1, segmentProgress[group.key] ?? 0));
                return (
                  <span
                    key={group.key}
                    style={{ width: `${pct}%` }}
                    className={cn(
                      "relative block h-full overflow-hidden rounded-full bg-[#E5E8E3]",
                      emptyGroups.has(group.key) ? "opacity-45" : "",
                    )}
                  >
                    <span
                      className="block h-full origin-left rounded-full"
                      style={{
                        backgroundColor: group.dot,
                        transform: `scaleX(${fill})`,
                      }}
                    />
                  </span>
                );
              })}
            </div>

            {/* Desktop filters row (at rest OR toggled open when stuck) */}
            {showFilters && (!stuck || stuckFiltersOpen) ? (
              <div className="mt-3 hidden border-t border-[#ECEFE9] pt-3 lg:block">
                {filterControls}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}

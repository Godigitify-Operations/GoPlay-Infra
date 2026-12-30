"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { LuSearch, LuX } from "react-icons/lu";

import type { ProjectHubPayload } from "@/lib/api/projects";
import { cn } from "@/lib/utils";

type ProjectsFilterBarProps = {
  filters: ProjectHubPayload["filters"];
};

function ProjectsFilterBarInner({ filters }: ProjectsFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentIndustry = searchParams.get("industry") ?? "";
  const currentSport = searchParams.get("sport") ?? "";
  const currentCity = searchParams.get("city") ?? "";
  const currentQ = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(currentQ);
  const [prevQ, setPrevQ] = useState(currentQ);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(Boolean(currentQ));
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  if (prevQ !== currentQ) {
    setPrevQ(currentQ);
    setQuery(currentQ);
  }

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  function updateParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    // Changing any filter resets pagination to page 1.
    next.delete("page");
    for (const [k, v] of Object.entries(patch)) {
      if (!v) next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(qs ? `/projects?${qs}` : "/projects", { scroll: false });
  }

  function onQueryChange(nextVal: string) {
    setQuery(nextVal);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateParams({ q: nextVal.trim() || null });
    }, 280);
  }

  return (
    <div className="sticky top-[58px] z-30 border-b border-[#DCE2E8] bg-white/95 backdrop-blur-md lg:top-[60px]">
      <div className="mx-auto flex w-full max-w-[1328px] flex-col gap-3 px-5 py-3 md:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-14 lg:py-0">
        {/* Industry text tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by industry"
          className="flex gap-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!currentIndustry}
            onClick={() => updateParams({ industry: null })}
            className={cn(
              "relative shrink-0 cursor-pointer py-2 text-[14px] font-semibold whitespace-nowrap transition-colors lg:py-4",
              !currentIndustry
                ? "text-goplay-ink"
                : "text-[#64748B] hover:text-goplay-ink",
            )}
          >
            All
            {!currentIndustry && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] bg-goplay-blue"
              />
            )}
          </button>

          {filters.industries.map((ind) => {
            const active = currentIndustry === ind.slug;
            return (
              <button
                key={ind.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateParams({ industry: ind.slug })}
                className={cn(
                  "relative shrink-0 cursor-pointer py-2 text-[14px] font-semibold whitespace-nowrap transition-colors lg:py-4",
                  active
                    ? "text-goplay-ink"
                    : "text-[#64748B] hover:text-goplay-ink",
                )}
              >
                {ind.short}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-goplay-blue"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Dropdowns + search */}
        <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap lg:py-2.5">
          <select
            aria-label="Filter by sport"
            value={currentSport}
            onChange={(e) => updateParams({ sport: e.target.value || null })}
            className="h-10 cursor-pointer rounded-full border border-[#DCE2E8] bg-white px-3.5 text-[13.5px] font-medium text-goplay-ink focus:border-goplay-blue focus:outline-none"
          >
            <option value="">All sports</option>
            {filters.sports.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by city"
            value={currentCity.toLowerCase()}
            onChange={(e) => updateParams({ city: e.target.value || null })}
            className="h-10 cursor-pointer rounded-full border border-[#DCE2E8] bg-white px-3.5 text-[13.5px] font-medium text-goplay-ink focus:border-goplay-blue focus:outline-none"
          >
            <option value="">All cities</option>
            {filters.cities.map((c) => (
              <option key={c} value={c.toLowerCase()}>
                {c}
              </option>
            ))}
          </select>

          {/* Mobile search toggle icon */}
          <button
            type="button"
            aria-label="Toggle search"
            onClick={() => setMobileSearchOpen((v) => !v)}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-[#DCE2E8] bg-white text-goplay-ink lg:hidden"
          >
            {mobileSearchOpen ? (
              <LuX aria-hidden className="size-4" />
            ) : (
              <LuSearch aria-hidden className="size-4" />
            )}
          </button>

          {/* Search input */}
          <div
            className={cn(
              "relative w-full lg:block lg:w-[210px]",
              mobileSearchOpen ? "block" : "hidden",
            )}
          >
            <LuSearch
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#64748B]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search projects"
              aria-label="Search projects"
              className="h-10 w-full rounded-full border border-[#DCE2E8] bg-[#F5F7FA] pr-4 pl-9 text-[13.5px] text-goplay-ink placeholder:text-[#64748B] focus:border-goplay-blue focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectsFilterBar(props: ProjectsFilterBarProps) {
  return (
    <Suspense fallback={<div className="h-[56px] border-b border-[#DCE2E8] bg-white" />}>
      <ProjectsFilterBarInner {...props} />
    </Suspense>
  );
}

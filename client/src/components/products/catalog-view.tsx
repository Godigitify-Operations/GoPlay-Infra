"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { scrollToEl } from "@/components/motion/smooth-scroll";
import {
  filterTagsConfirmed,
  productGroupConfigs,
  type ProductGroupKey,
} from "@/content/products";
import { ScrollTrigger } from "@/lib/gsap";
import {
  DEFAULT_PRODUCT_FILTER,
  matchesProductFilter,
  parseFilterParams,
  serializeFilterParams,
  type ProductFilterState,
} from "@/lib/products-filter";

import { FilterSheet } from "./filter-sheet";
import { GroupBar } from "./group-bar";
import { GroupBlock } from "./group-block";

const INITIAL_PROGRESS: Record<ProductGroupKey, number> = {
  sports: 0,
  "play-and-spaces": 0,
  training: 0,
  flooring: 0,
  merchandise: 0,
};

export function ProductsCatalogView() {
  const router = useRouter();
  const pathname = usePathname() ?? "/products";
  const searchParams = useSearchParams();

  // Production honesty rule: show filters in dev for preview/testing, hide in prod until GoPlay confirms tags.
  const showFilters =
    filterTagsConfirmed || process.env.NODE_ENV !== "production";

  const [filter, setFilter] = useState<ProductFilterState>(() =>
    showFilters ? parseFilterParams(searchParams) : DEFAULT_PRODUCT_FILTER,
  );
  const [activeTab, setActiveTab] = useState<"all" | ProductGroupKey>("all");
  const [segmentProgress, setSegmentProgress] =
    useState<Record<ProductGroupKey, number>>(INITIAL_PROGRESS);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  const lockSpyUntilRef = useRef(0);

  // Filtered groups
  const filteredGroups = useMemo(
    () =>
      productGroupConfigs.map((group) => ({
        group,
        items: showFilters
          ? group.products.filter((p) => matchesProductFilter(p, filter))
          : group.products,
      })),
    [filter, showFilters],
  );

  const emptyGroups = useMemo(() => {
    const set = new Set<ProductGroupKey>();
    filteredGroups.forEach(({ group, items }) => {
      if (items.length === 0) set.add(group.key);
    });
    return set;
  }, [filteredGroups]);

  // Update URL query string cleanly when filters change.
  const applyFilter = (next: ProductFilterState) => {
    setFilter(next);
    const qs = serializeFilterParams(next);
    router.replace(`${pathname}${qs}`, { scroll: false });
    setAnnounce("Filters applied");
  };

  const clearFilters = () => {
    setFilter(DEFAULT_PRODUCT_FILTER);
    router.replace(pathname, { scroll: false });
    setAnnounce("Filters cleared");
  };

  // Scroll-spy + rail progress per group section via GSAP ScrollTrigger.
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    productGroupConfigs.forEach((group) => {
      const el = document.getElementById(group.key);
      if (!el) return;

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 160px",
        end: "bottom 160px",
        scrub: true,
        onUpdate: (self) => {
          setSegmentProgress((prev) => {
            if (Math.abs(prev[group.key] - self.progress) < 0.01) return prev;
            return { ...prev, [group.key]: self.progress };
          });
          if (
            Date.now() > lockSpyUntilRef.current &&
            self.isActive &&
            !emptyGroups.has(group.key)
          ) {
            setActiveTab(group.key);
          }
        },
      });
      triggers.push(st);
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, [emptyGroups]);

  // Deep-link hash scroll on initial mount (e.g. /products#flooring).
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const target = document.getElementById(hash);
    if (!target) return;
    const id = window.setTimeout(() => {
      scrollToEl(target, -124);
    }, 150);
    return () => window.clearTimeout(id);
  }, []);

  const handleSelectTab = (key: "all" | ProductGroupKey) => {
    setActiveTab(key);
    lockSpyUntilRef.current = Date.now() + 900;

    if (key === "all") {
      const top = document.getElementById("products-catalog");
      if (top) scrollToEl(top, -20);
      window.history.replaceState(null, "", `${pathname}${serializeFilterParams(filter)}`);
      return;
    }

    const target = document.getElementById(key);
    if (target) {
      scrollToEl(target, -118);
      window.history.replaceState(
        null,
        "",
        `${pathname}${serializeFilterParams(filter)}#${key}`,
      );
    }
  };

  return (
    <div id="products-catalog" className="bg-[#F5F6F3] pb-14 lg:pb-20">
      <div aria-live="polite" className="sr-only">
        {announce}
      </div>

      <GroupBar
        activeTab={activeTab}
        emptyGroups={emptyGroups}
        segmentProgress={segmentProgress}
        filter={filter}
        showFilters={showFilters}
        onSelectTab={handleSelectTab}
        onFilterChange={applyFilter}
        onClearFilters={clearFilters}
        onOpenMobileFilters={() => setSheetOpen(true)}
      />

      {/* 5 Group sections (03-07, NO product counts in headings) */}
      <div className="mx-auto flex max-w-[1328px] flex-col gap-12 px-5 pt-9 md:px-10 lg:gap-[84px] lg:px-14 lg:pt-[56px]">
        {filteredGroups.map(({ group, items }) => (
          <GroupBlock
            key={group.key}
            group={group}
            items={items}
            showTags={showFilters}
            onClearFilters={clearFilters}
          />
        ))}
      </div>

      {/* Mobile bottom filter sheet */}
      <FilterSheet
        open={sheetOpen}
        filter={filter}
        onChange={applyFilter}
        onClear={clearFilters}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}

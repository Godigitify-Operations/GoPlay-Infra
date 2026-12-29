"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  LuArrowRight,
  LuArrowUpDown,
  LuFilter,
  LuSlidersHorizontal,
  LuX,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import {
  COLOUR_OPTIONS,
  countActiveFilters,
  filterAndSortShopProducts,
  getDefaultFilters,
  getPriceBounds,
  PAGE_SIZE,
  parseShopFilters,
  PERS_OPTIONS,
  serializeShopFilters,
  USE_OPTIONS,
} from "../../filter";
import type {
  ShopCategoryMeta,
  ShopFilterState,
  ShopPersonalisationKey,
  ShopProduct,
} from "../../types";
import { BulkOrders } from "./bulk-orders";
import { CategoryChips } from "./category-chips";
import { CategoryHeader } from "./category-header";
import { DevTodoChip } from "./dev-todo-chip";
import { ShopFilters } from "./shop-filters";
import { ShopItemCard } from "./shop-item-card";
import { MobileSortSheet, ShopSort } from "./shop-sort";

type ShopItemGridProps = {
  meta: ShopCategoryMeta;
  allProducts: readonly ShopProduct[];
};

function PromoTile({
  promo,
}: {
  promo: NonNullable<ShopCategoryMeta["promo"]>;
}) {
  return (
    <a
      href={promo.href}
      className="group/promo flex flex-col justify-between overflow-hidden rounded-[20px] bg-gradient-to-br from-[#3F33A8] via-[#4F43C2] to-[#2F2486] p-5 text-white shadow-[0_18px_38px_-22px_rgba(63,51,168,0.55)] transition-transform duration-300 hover:-translate-y-1 sm:p-6"
    >
      <div>
        <p className="text-[10.5px] font-extrabold tracking-[0.14em] text-[#FFCC0D] uppercase">
          {promo.eyebrow}
        </p>
        <h3 className="mt-2 text-[22px] leading-[1.12] font-extrabold tracking-[-0.025em] sm:text-[26px]">
          {promo.title}
        </h3>
        <p className="mt-2 text-[13px] leading-[1.5] text-white/85 sm:text-[13.5px]">
          {promo.line}
        </p>
      </div>

      {promo.kind === "shirt" && (
        <svg
          viewBox="0 0 180 160"
          fill="none"
          aria-hidden="true"
          className="mx-auto my-4 h-auto w-[122px] drop-shadow-[0_14px_20px_rgba(11,22,38,0.3)] sm:w-[140px]"
        >
          <path
            d="M52 20L18 40L29 76L49 66V146C49 150 52 153 56 153H124C128 153 131 150 131 146V66L151 76L162 40L128 20L110 17C106 25 99 29 90 29C81 29 74 25 70 17L52 20Z"
            fill="#FFCC0D"
          />
          <text
            x="90"
            y="66"
            textAnchor="middle"
            fill="#142438"
            fontSize="11"
            fontWeight="800"
            letterSpacing="1.2"
          >
            YOUR NAME
          </text>
          <text
            x="90"
            y="116"
            textAnchor="middle"
            fill="#142438"
            fontSize="44"
            fontWeight="800"
            letterSpacing="-2"
          >
            10
          </text>
        </svg>
      )}

      <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-white transition-transform duration-200 group-hover/promo:translate-x-1">
        <span>{promo.ctaLabel}</span>
        <LuArrowRight aria-hidden className="size-4 text-[#FFCC0D]" />
      </span>
    </a>
  );
}

export function ShopItemGrid({ meta, allProducts }: ShopItemGridProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const bounds = useMemo(() => getPriceBounds(allProducts), [allProducts]);
  const filters = useMemo(
    () => parseShopFilters(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  const availablePers = useMemo<ShopPersonalisationKey[]>(() => {
    const set = new Set<ShopPersonalisationKey>();
    allProducts.forEach((p) => {
      p.personalisation?.forEach((k) => set.add(k));
    });
    return Array.from(set);
  }, [allProducts]);

  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [gridTransitioning, setGridTransitioning] = useState(false);
  const firstNewCardRef = useRef<HTMLDivElement>(null);
  const filterBtnRef = useRef<HTMLButtonElement>(null);

  const filtered = useMemo(
    () => filterAndSortShopProducts(allProducts, filters),
    [allProducts, filters],
  );

  const total = filtered.length;
  const shownCount = Math.min(total, filters.page * PAGE_SIZE);
  const visibleItems = filtered.slice(0, shownCount);
  const activeCount = countActiveFilters(filters, bounds);
  const hasPromo = Boolean(meta.promo && total >= 4);
  const progressPct = total > 0 ? Math.round((shownCount / total) * 100) : 0;

  // Save scroll position + page count so back navigation restores smoothly.
  useEffect(() => {
    const key = `gp-shop-scroll:${pathname}`;
    const saved = window.sessionStorage.getItem(key);
    if (saved) {
      const y = Number(saved);
      window.sessionStorage.removeItem(key);
      if (Number.isFinite(y) && y > 0) {
        requestAnimationFrame(() => window.scrollTo(0, y));
      }
    }
    return () => {
      window.sessionStorage.setItem(key, String(window.scrollY));
    };
  }, [pathname]);

  // Lock body scroll when mobile filter sheet is open.
  useEffect(() => {
    if (!filterSheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setFilterSheetOpen(false);
        filterBtnRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [filterSheetOpen]);

  function applyFilters(patch: Partial<ShopFilterState>, animateGrid = true) {
    const next: ShopFilterState = { ...filters, ...patch };
    const qs = serializeShopFilters(next, bounds);
    const targetUrl = qs ? `${pathname}?${qs}` : pathname;

    if (
      animateGrid &&
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setGridTransitioning(true);
      window.setTimeout(() => {
        router.replace(targetUrl, { scroll: false });
        setGridTransitioning(false);
      }, 150);
    } else {
      router.replace(targetUrl, { scroll: false });
    }
  }

  function clearAll() {
    applyFilters({
      ...getDefaultFilters(),
      sort: filters.sort, // Keep sort when clearing filters (per spec §4.1)
    });
  }

  function handleLoadMore() {
    const prevShown = shownCount;
    applyFilters({ page: filters.page + 1 }, false);
    window.setTimeout(() => {
      const card = firstNewCardRef.current?.querySelector<HTMLElement>("a, button");
      if (prevShown < total) card?.focus();
    }, 80);
  }

  // Build removable active filter chips for the toolbar.
  const activeChips: { key: string; label: string; remove: () => void; dot?: string }[] = [];
  if (filters.type) {
    const label =
      meta.typeChips.find((c) => c.value === filters.type)?.label ?? filters.type;
    activeChips.push({
      key: `type-${filters.type}`,
      label,
      remove: () => applyFilters({ type: "", page: 1 }),
    });
  }
  filters.sizes.forEach((sz) => {
    activeChips.push({
      key: `size-${sz}`,
      label: `Size ${sz}`,
      remove: () =>
        applyFilters({
          sizes: filters.sizes.filter((s) => s !== sz),
          page: 1,
        }),
    });
  });
  filters.colours.forEach((colKey) => {
    const metaCol = COLOUR_OPTIONS.find((c) => c.key === colKey);
    activeChips.push({
      key: `col-${colKey}`,
      label: metaCol?.label ?? colKey,
      dot: metaCol?.hex,
      remove: () =>
        applyFilters({
          colours: filters.colours.filter((c) => c !== colKey),
          page: 1,
        }),
    });
  });
  const hasMin = filters.minPrice !== null && filters.minPrice > bounds.min;
  const hasMax = filters.maxPrice !== null && filters.maxPrice < bounds.max;
  if (hasMin || hasMax) {
    activeChips.push({
      key: "price",
      label: `₹${filters.minPrice ?? bounds.min}–₹${filters.maxPrice ?? bounds.max}`,
      remove: () =>
        applyFilters({ minPrice: null, maxPrice: null, page: 1 }),
    });
  }
  if (filters.inStockOnly) {
    activeChips.push({
      key: "stock",
      label: "In stock",
      remove: () => applyFilters({ inStockOnly: false, page: 1 }),
    });
  }
  filters.uses.forEach((u) => {
    const label = USE_OPTIONS.find((opt) => opt.key === u)?.label ?? u;
    activeChips.push({
      key: `use-${u}`,
      label,
      remove: () =>
        applyFilters({ uses: filters.uses.filter((x) => x !== u), page: 1 }),
    });
  });
  filters.personalisation.forEach((p) => {
    const label = PERS_OPTIONS.find((opt) => opt.key === p)?.label ?? p;
    activeChips.push({
      key: `pers-${p}`,
      label,
      remove: () =>
        applyFilters({
          personalisation: filters.personalisation.filter((x) => x !== p),
          page: 1,
        }),
    });
  });

  // Insert promo tile as the 4th grid item when there are ≥ 4 results.
  const gridCells: Array<
    | { kind: "product"; product: ShopProduct; index: number }
    | { kind: "promo" }
  > = [];
  visibleItems.forEach((product, idx) => {
    if (hasPromo && idx === 3) {
      gridCells.push({ kind: "promo" });
    }
    gridCells.push({ kind: "product", product, index: idx });
  });

  return (
    <div className="bg-white pb-24 lg:pb-16">
      <div className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-4 lg:px-14 lg:pt-6">
        {/* 01 Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-[13px] text-[#64748B]">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={routes.home} className="hover:text-[#0033B8] hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={routes.public.shop}
                className="hover:text-[#0033B8] hover:underline"
              >
                Shop
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-bold text-[#142438]">
              {meta.title}
            </li>
          </ol>
        </nav>

        {/* 02 Category Header */}
        <div className="shop-list-rise mt-3.5">
          <CategoryHeader meta={meta} />
        </div>

        {/* 03 Type Chips */}
        <div className="shop-list-rise mt-5" style={{ animationDelay: "80ms" }}>
          <CategoryChips
            chips={meta.typeChips}
            activeType={filters.type}
            onSelectType={(val) => applyFilters({ type: val, page: 1 })}
          />
        </div>

        {/* 04–06 Sidebar + Main listing column */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[290px_minmax(0,1fr)] lg:items-start lg:gap-8">
          {/* 05 Desktop Sticky Sidebar */}
          <aside
            className="shop-list-rise hidden lg:sticky lg:top-[84px] lg:block lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto lg:[scrollbar-width:thin]"
            style={{ animationDelay: "120ms" }}
          >
            <ShopFilters
              meta={meta}
              filters={filters}
              bounds={bounds}
              availablePers={availablePers}
              onUpdate={(patch) => applyFilters(patch)}
              onClearAll={clearAll}
              onOpenSizeGuide={() => setSizeGuideOpen(true)}
            />
          </aside>

          {/* Main Column */}
          <div className="min-w-0">
            {/* 04 Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <p
                  aria-live="polite"
                  className="text-[14px] text-[#4A5B73]"
                >
                  <strong className="font-extrabold text-[#142438] tabular-nums">
                    {total}
                  </strong>{" "}
                  {total === 1 ? "product" : "products"}
                </p>

                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    aria-label={`Remove filter: ${chip.label}`}
                    onClick={chip.remove}
                    className="shop-chip-in inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-full bg-[#EEF3FD] px-3 text-[12px] font-bold text-[#0033B8] transition-colors hover:bg-[#DCE7FB]"
                  >
                    {chip.dot && (
                      <span
                        aria-hidden="true"
                        className="size-2.5 rounded-full ring-1 ring-black/15"
                        style={{ backgroundColor: chip.dot }}
                      />
                    )}
                    <span>{chip.label}</span>
                    <LuX aria-hidden className="size-3" />
                  </button>
                ))}
              </div>

              <ShopSort
                value={filters.sort}
                onChange={(sort) => applyFilters({ sort, page: 1 })}
              />
            </div>

            {/* 06 Grid or Empty State */}
            {total === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[24px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-16 text-center">
                <span
                  aria-hidden="true"
                  className="flex size-14 items-center justify-center rounded-full bg-white text-[#4A5B73] shadow-sm"
                >
                  <LuFilter className="size-6" />
                </span>
                <h2 className="mt-4 text-[22px] font-extrabold text-[#142438]">
                  No {meta.pluralLabel} match these filters
                </h2>
                <p className="mt-1.5 max-w-[420px] text-[14.5px] leading-relaxed text-[#4A5B73]">
                  {meta.emptyLine}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#142438] px-6 text-[14px] font-bold text-white hover:bg-[#0B1626]"
                  >
                    Clear filters
                  </button>
                  <Link
                    href="/contact?type=shop"
                    className="inline-flex h-11 items-center justify-center rounded-full border border-[#DCE3EA] bg-white px-6 text-[14px] font-bold text-[#142438] hover:border-[#142438]"
                  >
                    Ask us
                  </Link>
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  "grid grid-cols-2 gap-3 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] sm:gap-4 lg:grid-cols-3",
                  gridTransitioning
                    ? "translate-y-1 opacity-0"
                    : "translate-y-0 opacity-100",
                )}
              >
                {gridCells.map((cell) => {
                  if (cell.kind === "promo" && meta.promo) {
                    return <PromoTile key="promo-tile" promo={meta.promo} />;
                  }
                  if (cell.kind !== "product") return null;
                  const isFirstNew =
                    filters.page > 1 &&
                    cell.index === (filters.page - 1) * PAGE_SIZE;
                  return (
                    <div
                      key={cell.product.id}
                      ref={isFirstNew ? firstNewCardRef : undefined}
                      className="h-full"
                    >
                      <ShopItemCard product={cell.product} className="h-full" />
                    </div>
                  );
                })}
              </div>
            )}

            {/* 07 End of list / Load more */}
            {total > 0 && (
              <div className="mt-10 flex flex-col items-center gap-3 text-center">
                <p className="text-[13.5px] text-[#4A5B73]">
                  Showing{" "}
                  <strong className="font-extrabold text-[#142438] tabular-nums">
                    {shownCount}
                  </strong>{" "}
                  of{" "}
                  <strong className="font-extrabold text-[#142438] tabular-nums">
                    {total}
                  </strong>{" "}
                  {meta.pluralLabel}
                </p>
                <div className="h-1 w-[220px] overflow-hidden rounded-full bg-[#E6ECF2]">
                  <div
                    className="h-full rounded-full bg-[#142438] transition-[width] duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                {total > shownCount && (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="mt-2 inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#142438] px-7 text-[14px] font-bold text-white transition-colors hover:bg-[#0033B8]"
                  >
                    Load more
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 08 Bulk strip */}
      <div className="mt-14">
        <BulkOrders />
      </div>

      {/* Mobile sticky Sort / Filter bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 divide-x divide-[#E3E9EF] border-t border-[#E3E9EF] bg-white/95 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setSortSheetOpen(true)}
          className="flex h-[52px] cursor-pointer items-center justify-center gap-2 text-[14px] font-bold text-[#142438]"
        >
          <LuArrowUpDown aria-hidden className="size-4 text-[#4A5B73]" />
          <span>Sort</span>
        </button>
        <button
          ref={filterBtnRef}
          type="button"
          onClick={() => setFilterSheetOpen(true)}
          className="flex h-[52px] cursor-pointer items-center justify-center gap-2 text-[14px] font-bold text-[#142438]"
        >
          <LuSlidersHorizontal aria-hidden className="size-4 text-[#4A5B73]" />
          <span>Filter</span>
          {activeCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0033B8] px-1.5 text-[11px] font-extrabold text-white tabular-nums">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile Filter bottom sheet */}
      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <div
            aria-hidden="true"
            onClick={() => setFilterSheetOpen(false)}
            className="shop-scrim-in fixed inset-0 bg-[#142438]/45"
          />
          <div className="shop-sheet-in relative z-10 flex max-h-[85vh] w-full flex-col rounded-t-[24px] bg-white shadow-2xl">
            <div className="shrink-0 px-4 pt-3 pb-2">
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#CBD5E1]"
              />
              <div className="flex items-center justify-between">
                <h2 className="text-[17px] font-extrabold text-[#142438]">
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setFilterSheetOpen(false);
                    filterBtnRef.current?.focus();
                  }}
                  aria-label="Close filters"
                  className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#F2F5F9]"
                >
                  <LuX aria-hidden className="size-4.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              <ShopFilters
                meta={meta}
                filters={filters}
                bounds={bounds}
                availablePers={availablePers}
                onUpdate={(patch) => applyFilters(patch, false)}
                onClearAll={clearAll}
                onOpenSizeGuide={() => setSizeGuideOpen(true)}
                inSheet
              />
            </div>

            <div className="flex shrink-0 items-center gap-3 border-t border-[#E6ECF2] bg-white px-4 py-3.5">
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#DCE3EA] bg-white px-5 text-[14px] font-bold text-[#142438]"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#142438] px-5 text-[14px] font-bold text-white"
              >
                Show {total} {total === 1 ? "product" : "products"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sort bottom sheet */}
      <MobileSortSheet
        open={sortSheetOpen}
        value={filters.sort}
        onChange={(sort) => applyFilters({ sort, page: 1 })}
        onClose={() => setSortSheetOpen(false)}
      />

      {/* Shared Size guide modal triggered from sidebar */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Size guide"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#142438]/55 p-4 backdrop-blur-xs"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-[20px] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-extrabold text-[#142438]">
                Size guide <DevTodoChip label="TODO chart" />
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#F2F5F9]"
              >
                <LuX aria-hidden className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-[#4A5B73]">
              Final chest and length measurements for S–XXL and kids sizes
              (4–6 to 13–14) will be added once GoPlay confirms the garment
              chart.
            </p>
            <button
              type="button"
              onClick={() => setSizeGuideOpen(false)}
              className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full bg-[#142438] text-[13.5px] font-bold text-white"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  LuArrowRight,
  LuArrowUpLeft,
  LuChevronLeft,
  LuClock,
  LuSearch,
  LuTrendingUp,
  LuX,
} from "react-icons/lu";

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { navbarSearchCopy, popularSearches } from "@/content/navbar";
import { cn } from "@/lib/utils";

import type { SearchFilterType } from "./types";
import { useNavbarSearch } from "./use-search";

const TABS: readonly { id: SearchFilterType; label: string }[] = [
  { id: "all", label: "All" },
  { id: "product", label: "Products" },
  { id: "service", label: "Services" },
  { id: "shop", label: "Shop" },
  { id: "project", label: "Projects" },
];

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatPrice(paise: number) {
  return inrFormatter.format(Math.round(paise / 100));
}

type MobileSearchProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MobileSearch({ open, onOpenChange }: MobileSearchProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const search = useNavbarSearch("all");

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(t);
  }, [open]);

  function navigateTo(href: string, queryToSave?: string) {
    if (queryToSave) search.saveRecent(queryToSave);
    onOpenChange(false);
    router.push(href);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        data-lenis-prevent
        className="inset-0 h-[100dvh] w-full max-w-none gap-0 border-0 bg-white p-0 text-[#142438] duration-300"
      >
        <SheetTitle className="sr-only">Search GoPlay Infra</SheetTitle>

        {/* Top search input row */}
        <div className="flex items-center gap-2 border-b border-[#E5EAF0] px-3 py-2.5">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Back"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#142438] hover:bg-[#F2F5F9]"
          >
            <LuChevronLeft aria-hidden className="size-5" />
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = search.query.trim();
              if (q.length >= 2) {
                navigateTo(`/search?q=${encodeURIComponent(q)}`, q);
              }
            }}
            className="flex h-[44px] flex-1 items-center gap-2 rounded-full bg-[#F2F4F7] px-3.5 ring-2 ring-[#0033B8]"
          >
            <LuSearch aria-hidden className="size-4 shrink-0 text-[#0033B8]" />
            <input
              ref={inputRef}
              type="search"
              value={search.query}
              onChange={(e) => search.setQuery(e.target.value)}
              placeholder={navbarSearchCopy.placeholder}
              aria-label="Search products, services, and shop"
              className="w-full bg-transparent text-[15px] font-medium text-[#142438] placeholder:text-[#8A96A5] outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {search.query && (
              <button
                type="button"
                onClick={() => {
                  search.setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4A5B73]"
              >
                <LuX aria-hidden className="size-4" />
              </button>
            )}
          </form>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-[#EDF1F5] px-4 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((tab) => {
            const active = search.filterType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => search.setFilterType(tab.id)}
                className={cn(
                  "h-9 shrink-0 cursor-pointer rounded-full px-4 text-[13px] font-semibold transition-colors",
                  active
                    ? "bg-[#142438] text-white"
                    : "border border-[#DDE6EB] bg-white text-[#4A5B73]",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Loading bar */}
        {search.loading && (
          <div className="relative h-[2px] w-full overflow-hidden bg-[#EEF3FD]">
            <span className="nav3-loading-bar absolute inset-y-0 left-0 w-1/3 bg-[#0033B8]" />
          </div>
        )}

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {!search.hasQuery ? (
            <div>
              {popularSearches.length > 0 && (
                <div>
                  <p className="text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
                    {navbarSearchCopy.popularHeading}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {popularSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => search.setQuery(term)}
                        className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#E3E9EF] bg-white px-3.5 text-[13.5px] font-medium text-[#142438]"
                      >
                        <LuTrendingUp
                          aria-hidden
                          className="size-3.5 text-[#8A96A5]"
                        />
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {search.recent.length > 0 && (
                <div className="mt-6 border-t border-[#EDF1F5] pt-4">
                  <p className="text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
                    {navbarSearchCopy.recentHeading}
                  </p>
                  <ul className="mt-2 flex flex-col gap-0.5">
                    {search.recent.map((term) => (
                      <li
                        key={term}
                        className="flex min-h-[44px] items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => search.setQuery(term)}
                          className="flex flex-1 cursor-pointer items-center gap-2.5 text-left text-[14.5px] font-medium text-[#142438]"
                        >
                          <LuClock
                            aria-hidden
                            className="size-4 text-[#8A96A5]"
                          />
                          <span className="truncate">{term}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => search.removeRecent(term)}
                          aria-label={`Remove ${term}`}
                          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-[#8A96A5]"
                        >
                          <LuX aria-hidden className="size-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : search.error ? (
            <div className="py-10 text-center">
              <p className="text-[14.5px] font-medium text-[#142438]">
                {search.error}
              </p>
              <button
                type="button"
                onClick={search.retry}
                className="mt-3 cursor-pointer text-[14px] font-bold text-[#0033B8] underline"
              >
                Try again
              </button>
            </div>
          ) : search.results.total === 0 && !search.loading ? (
            <div className="py-10 text-center">
              <p className="text-[15.5px] font-bold text-[#142438]">
                No results for &ldquo;{search.query.trim()}&rdquo;.
              </p>
              <p className="mt-1 text-[13.5px] text-[#4A5B73]">
                {navbarSearchCopy.emptyTip}
              </p>
              <Link
                href={`/contact?message=${encodeURIComponent(search.query.trim())}`}
                onClick={() => onOpenChange(false)}
                className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-full bg-[#0033B8] px-6 text-[14px] font-bold text-white"
              >
                <span>{navbarSearchCopy.emptyCta}</span>
                <LuArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Suggestions with ↖ fill icon */}
              {search.results.suggestions.length > 0 && (
                <ul className="flex flex-col border-b border-[#EDF1F5] pb-2">
                  {search.results.suggestions.map((sug) => (
                    <li key={sug} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => search.setQuery(sug)}
                        className="flex min-h-[44px] flex-1 cursor-pointer items-center gap-2.5 text-left text-[14.5px] font-medium text-[#142438]"
                      >
                        <LuSearch
                          aria-hidden
                          className="size-4 shrink-0 text-[#8A96A5]"
                        />
                        <span>{sug}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          search.setQuery(sug);
                          inputRef.current?.focus();
                        }}
                        aria-label={`Fill "${sug}"`}
                        className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#8A96A5]"
                      >
                        <LuArrowUpLeft aria-hidden className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {/* Products and Services */}
              {search.results.groups.productsServices.length > 0 && (
                <div>
                  <p className="text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
                    {navbarSearchCopy.productsServicesHeading}
                  </p>
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {search.results.groups.productsServices.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() =>
                            navigateTo(item.href, search.query.trim())
                          }
                          className="flex min-h-[60px] items-center gap-3 rounded-[14px] p-1.5 active:bg-[#F4F6F9]"
                        >
                          <div className="size-12 shrink-0 overflow-hidden rounded-[10px] bg-[#F2F4F7]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14.5px] font-semibold text-[#142438]">
                              {item.title}
                            </p>
                            <p className="truncate text-[12.5px] text-[#4A5B73]">
                              {item.subtitle}
                            </p>
                          </div>
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                              item.type === "service"
                                ? "bg-[#FFF1E6] text-[#C2410C]"
                                : "bg-[#EEF3FD] text-[#0033B8]",
                            )}
                          >
                            {item.type === "service" ? "Service" : "Product"}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Shop */}
              {search.results.groups.shop.length > 0 && (
                <div>
                  <p className="text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
                    {navbarSearchCopy.shopHeading}
                  </p>
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {search.results.groups.shop.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() =>
                            navigateTo(item.href, search.query.trim())
                          }
                          className="flex min-h-[60px] items-center gap-3 rounded-[14px] p-1.5 active:bg-[#F4F6F9]"
                        >
                          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[#F5F7FA]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image}
                              alt=""
                              className={
                                item.image.endsWith(".svg")
                                  ? "h-8 w-8 object-contain"
                                  : "h-full w-full object-cover"
                              }
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14.5px] font-semibold text-[#142438]">
                              {item.title}
                            </p>
                            <p className="truncate text-[12.5px] font-semibold text-[#142438] tabular-nums">
                              {formatPrice(item.price)}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#E8F5E3] px-2.5 py-0.5 text-[11px] font-bold text-[#1B9800]">
                            Shop
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom see all button */}
        {search.hasQuery && search.results.total > 0 && (
          <div className="border-t border-[#E5EAF0] bg-white p-4">
            <button
              type="button"
              onClick={() =>
                navigateTo(
                  `/search?q=${encodeURIComponent(search.query.trim())}`,
                  search.query.trim(),
                )
              }
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#142438] text-[14.5px] font-bold text-white"
            >
              <span>See all {search.results.total} results</span>
              <LuArrowRight aria-hidden className="size-4" />
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

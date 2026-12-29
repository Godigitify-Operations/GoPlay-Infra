"use client";

import Link from "next/link";
import {
  LuArrowRight,
  LuArrowUpRight,
  LuClock,
  LuSearch,
  LuTrendingUp,
  LuX,
} from "react-icons/lu";

import {
  navbarSearchCopy,
  popularSearches,
  shopJumpTiles,
} from "@/content/navbar";
import { cn } from "@/lib/utils";

import type { SearchResponse } from "./types";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatPrice(paise: number) {
  return inrFormatter.format(Math.round(paise / 100));
}

function HighlightMatch({
  text,
  query,
  mode,
}: {
  text: string;
  query: string;
  mode: "bold" | "blue";
}) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);
  return (
    <>
      {before}
      <span
        className={
          mode === "blue" ? "font-bold text-[#0033B8]" : "font-bold text-[#142438]"
        }
      >
        {match}
      </span>
      {after}
    </>
  );
}

export type FlatSearchOption = {
  key: string;
  label: string;
  href?: string;
  queryValue?: string;
};

export function getFlatSearchOptions(
  hasQuery: boolean,
  results: SearchResponse,
): FlatSearchOption[] {
  if (!hasQuery) return [];
  const options: FlatSearchOption[] = [];

  results.suggestions.forEach((s, i) => {
    options.push({
      key: `sug-${i}-${s}`,
      label: s,
      queryValue: s,
    });
  });

  results.groups.productsServices.forEach((item, i) => {
    options.push({
      key: `ps-${i}-${item.href}`,
      label: item.title,
      href: item.href,
    });
  });

  results.groups.shop.forEach((item, i) => {
    options.push({
      key: `shop-${i}-${item.href}`,
      label: item.title,
      href: item.href,
    });
  });

  results.groups.projects.forEach((item, i) => {
    options.push({
      key: `proj-${i}-${item.href}`,
      label: item.title,
      href: item.href,
    });
  });

  return options;
}

type SearchPanelProps = {
  id: string;
  query: string;
  hasQuery: boolean;
  results: SearchResponse;
  loading: boolean;
  error: string | null;
  recent: string[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onPickQuery: (value: string) => void;
  onRemoveRecent: (value: string) => void;
  onNavigate: (href: string, queryLabel?: string) => void;
  onRetry: () => void;
};

export function SearchPanel({
  id,
  query,
  hasQuery,
  results,
  loading,
  error,
  recent,
  activeIndex,
  onActiveIndexChange,
  onPickQuery,
  onRemoveRecent,
  onNavigate,
  onRetry,
}: SearchPanelProps) {
  let cursor = 0;

  return (
    <div
      data-lenis-prevent
      className={cn(
        "nav3-panel-in absolute top-[calc(100%+10px)] right-0 z-[65] max-h-[calc(100dvh-120px)] overflow-y-auto rounded-[20px] bg-white shadow-[0_0_0_1px_#E3E9EF,0_40px_80px_-30px_rgba(20,36,56,0.45)]",
        hasQuery ? "w-[600px] max-w-[calc(100vw-32px)]" : "w-[520px] max-w-[calc(100vw-32px)]",
      )}
    >
      {/* Thin blue loading bar (only when >300ms) */}
      {loading && (
        <div className="relative h-[2px] w-full overflow-hidden bg-[#EEF3FD]">
          <span className="nav3-loading-bar absolute inset-y-0 left-0 w-1/3 bg-[#0033B8]" />
        </div>
      )}

      {!hasQuery ? (
        <div className="p-5">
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
                    onClick={() => onPickQuery(term)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#E3E9EF] bg-white px-3.5 text-[13px] font-medium text-[#142438] transition-colors hover:border-[#0033B8]/40 hover:bg-[#F4F6F9]"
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

          {recent.length > 0 && (
            <div className="mt-5 border-t border-[#EDF1F5] pt-4">
              <p className="text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
                {navbarSearchCopy.recentHeading}
              </p>
              <ul className="mt-2 flex flex-col gap-0.5">
                {recent.map((term) => (
                  <li
                    key={term}
                    className="flex items-center justify-between gap-2 rounded-[10px] px-2 py-1.5 transition-colors hover:bg-[#F4F6F9]"
                  >
                    <button
                      type="button"
                      onClick={() => onPickQuery(term)}
                      className="flex flex-1 cursor-pointer items-center gap-2.5 text-left text-[13.5px] font-medium text-[#142438]"
                    >
                      <LuClock aria-hidden className="size-3.5 text-[#8A96A5]" />
                      <span className="truncate">{term}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveRecent(term)}
                      aria-label={`Remove ${term} from recent searches`}
                      className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-[#8A96A5] hover:bg-[#E5E9EF] hover:text-[#142438]"
                    >
                      <LuX aria-hidden className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 border-t border-[#EDF1F5] pt-4">
            <p className="text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
              {navbarSearchCopy.jumpHeading}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {shopJumpTiles.map((tile) => (
                <Link
                  key={tile.label}
                  href={tile.href}
                  onClick={() => onNavigate(tile.href)}
                  style={{ backgroundColor: tile.tint }}
                  className="group flex flex-col items-center rounded-[14px] p-3 text-center transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div className="flex h-[54px] w-full items-center justify-center overflow-hidden rounded-[10px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tile.image}
                      alt={tile.alt}
                      className={
                        tile.image.endsWith(".svg")
                          ? "h-11 w-11 object-contain"
                          : "h-full w-full object-cover"
                      }
                    />
                  </div>
                  <span className="mt-2 text-[12.5px] font-bold text-[#142438]">
                    {tile.label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : error ? (
        <div className="p-6 text-center">
          <p className="text-[14.5px] font-medium text-[#142438]">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex cursor-pointer items-center gap-1 text-[13.5px] font-bold text-[#0033B8] hover:underline"
          >
            Try again
          </button>
        </div>
      ) : results.total === 0 && !loading ? (
        <div className="p-7 text-center">
          <p className="text-[15px] font-bold text-[#142438]">
            No results for &ldquo;{query.trim()}&rdquo;.
          </p>
          <p className="mt-1 text-[13.5px] text-[#4A5B73]">
            {navbarSearchCopy.emptyTip}
          </p>
          <Link
            href={`/contact?message=${encodeURIComponent(query.trim())}`}
            onClick={() =>
              onNavigate(
                `/contact?message=${encodeURIComponent(query.trim())}`,
                query.trim(),
              )
            }
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0033B8] px-5 text-[13.5px] font-bold text-white transition-colors hover:bg-[#002892]"
          >
            <span>{navbarSearchCopy.emptyCta}</span>
            <LuArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>
      ) : (
        <div id={id} role="listbox" aria-label="Search results">
          {/* Live polite result count */}
          <span className="sr-only" aria-live="polite">
            {results.total} {results.total === 1 ? "result" : "results"}
          </span>

          {/* Suggestions */}
          {results.suggestions.length > 0 && (
            <ul className="border-b border-[#EDF1F5] px-2 py-2">
              {results.suggestions.map((sug) => {
                const idx = cursor++;
                const selected = idx === activeIndex;
                return (
                  <li key={`sug-${sug}`} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      onMouseEnter={() => onActiveIndexChange(idx)}
                      onClick={() => onPickQuery(sug)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2 text-left text-[14px] text-[#142438] transition-colors duration-150",
                        selected ? "bg-[#F4F6F9]" : "hover:bg-[#F4F6F9]",
                      )}
                    >
                      <LuSearch
                        aria-hidden
                        className="size-3.5 shrink-0 text-[#8A96A5]"
                      />
                      <span>
                        <HighlightMatch text={sug} query={query} mode="bold" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Products and Services */}
          {results.groups.productsServices.length > 0 && (
            <div className="px-3 pt-3.5 pb-2">
              <p className="px-2 text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
                {navbarSearchCopy.productsServicesHeading}
              </p>
              <ul className="mt-2 flex flex-col gap-0.5">
                {results.groups.productsServices.map((item) => {
                  const idx = cursor++;
                  const selected = idx === activeIndex;
                  const isService = item.type === "service";
                  return (
                    <li
                      key={`ps-${item.href}`}
                      role="option"
                      aria-selected={selected}
                    >
                      <Link
                        href={item.href}
                        onMouseEnter={() => onActiveIndexChange(idx)}
                        onClick={() => onNavigate(item.href, query.trim())}
                        className={cn(
                          "flex items-center gap-3 rounded-[12px] p-2 transition-colors duration-150",
                          selected ? "bg-[#F4F6F9]" : "hover:bg-[#F4F6F9]",
                        )}
                      >
                        <div className="size-[52px] shrink-0 overflow-hidden rounded-[10px] bg-[#F2F4F7]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14.5px] font-semibold text-[#142438]">
                            <HighlightMatch
                              text={item.title}
                              query={query}
                              mode="blue"
                            />
                          </p>
                          <p className="truncate text-[12.5px] text-[#4A5B73]">
                            {item.subtitle}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                            isService
                              ? "bg-[#FFF1E6] text-[#C2410C]"
                              : "bg-[#EEF3FD] text-[#0033B8]",
                          )}
                        >
                          {isService ? "Service" : "Product"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Shop */}
          {results.groups.shop.length > 0 && (
            <div className="px-3 pt-2 pb-2">
              <p className="px-2 text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
                {navbarSearchCopy.shopHeading}
              </p>
              <ul className="mt-2 flex flex-col gap-0.5">
                {results.groups.shop.map((item) => {
                  const idx = cursor++;
                  const selected = idx === activeIndex;
                  return (
                    <li
                      key={`shop-${item.href}`}
                      role="option"
                      aria-selected={selected}
                    >
                      <Link
                        href={item.href}
                        onMouseEnter={() => onActiveIndexChange(idx)}
                        onClick={() => onNavigate(item.href, query.trim())}
                        className={cn(
                          "flex items-center gap-3 rounded-[12px] p-2 transition-colors duration-150",
                          selected ? "bg-[#F4F6F9]" : "hover:bg-[#F4F6F9]",
                        )}
                      >
                        <div className="flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[#F5F7FA]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image}
                            alt=""
                            className={
                              item.image.endsWith(".svg")
                                ? "h-9 w-9 object-contain"
                                : "h-full w-full object-cover"
                            }
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14.5px] font-semibold text-[#142438]">
                            <HighlightMatch
                              text={item.title}
                              query={query}
                              mode="blue"
                            />
                          </p>
                          <p className="truncate text-[12.5px] text-[#4A5B73]">
                            {item.subtitle ? `${item.subtitle} · ` : ""}
                            <span className="font-semibold text-[#142438] tabular-nums">
                              {formatPrice(item.price)}
                            </span>
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#E8F5E3] px-2.5 py-0.5 text-[11px] font-bold text-[#1B9800]">
                          Shop
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Projects (hidden when empty) */}
          {results.groups.projects.length > 0 && (
            <div className="px-3 pt-2 pb-2">
              <p className="px-2 text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
                {navbarSearchCopy.projectsHeading}
              </p>
              <ul className="mt-2 flex flex-col gap-0.5">
                {results.groups.projects.map((item) => {
                  const idx = cursor++;
                  const selected = idx === activeIndex;
                  return (
                    <li
                      key={`proj-${item.href}`}
                      role="option"
                      aria-selected={selected}
                    >
                      <Link
                        href={item.href}
                        onMouseEnter={() => onActiveIndexChange(idx)}
                        onClick={() => onNavigate(item.href, query.trim())}
                        className={cn(
                          "flex items-center gap-3 rounded-[12px] p-2 transition-colors duration-150",
                          selected ? "bg-[#F4F6F9]" : "hover:bg-[#F4F6F9]",
                        )}
                      >
                        <div className="size-[52px] shrink-0 overflow-hidden rounded-[10px] bg-[#F2F4F7]">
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
                        <LuArrowUpRight
                          aria-hidden
                          className="size-4 shrink-0 text-[#8A96A5]"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between gap-3 border-t border-[#EDF1F5] bg-[#FAFBFC] px-5 py-3 text-[12.5px]">
            <span className="text-[#8A96A5]">
              {navbarSearchCopy.keyboardHint}
            </span>
            <Link
              href={`/search?q=${encodeURIComponent(query.trim())}`}
              onClick={() =>
                onNavigate(
                  `/search?q=${encodeURIComponent(query.trim())}`,
                  query.trim(),
                )
              }
              className="inline-flex items-center gap-1 font-bold text-[#0033B8] hover:underline"
            >
              <span>See all results for &ldquo;{query.trim()}&rdquo;</span>
              <LuArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

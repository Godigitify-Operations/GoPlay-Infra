"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LuSearch, LuX } from "react-icons/lu";

import { navbarSearchCopy, searchHints } from "@/content/navbar";
import { cn } from "@/lib/utils";

import { getFlatSearchOptions, SearchPanel } from "./search-panel";
import { useNavbarSearch } from "./use-search";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SearchPill() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const [open, setOpen] = useState(false);
  const [hintIdx, setHintIdx] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true,
  );

  const search = useNavbarSearch("all");
  const flatOptions = useMemo(
    () => getFlatSearchOptions(search.hasQuery, search.results),
    [search.hasQuery, search.results],
  );

  useEffect(() => {
    if (open || reducedMotion) return;
    const id = window.setInterval(() => {
      setHintIdx((prev) => (prev + 1) % searchHints.length);
    }, 2500);
    return () => window.clearInterval(id);
  }, [open, reducedMotion]);

  // Global `/` and `Ctrl/⌘ + K` shortcuts.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
        return;
      }

      if (e.key === "/" && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Outside click closes search.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function handleNavigate(href: string, queryLabel?: string) {
    if (queryLabel) search.saveRecent(queryLabel);
    setOpen(false);
    inputRef.current?.blur();
    router.push(href);
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (e.key === "ArrowDown" && flatOptions.length > 0) {
      e.preventDefault();
      search.setActiveIndex((prev) => (prev + 1) % flatOptions.length);
      return;
    }

    if (e.key === "ArrowUp" && flatOptions.length > 0) {
      e.preventDefault();
      search.setActiveIndex((prev) =>
        prev <= 0 ? flatOptions.length - 1 : prev - 1,
      );
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      const picked =
        search.activeIndex >= 0 ? flatOptions[search.activeIndex] : null;
      if (picked?.href) {
        handleNavigate(picked.href, search.query.trim());
        return;
      }
      if (picked?.queryValue) {
        search.setQuery(picked.queryValue);
        search.saveRecent(picked.queryValue);
        return;
      }
      const trimmed = search.query.trim();
      if (trimmed.length >= 2) {
        handleNavigate(`/search?q=${encodeURIComponent(trimmed)}`, trimmed);
      }
    }
  }

  const currentHint = searchHints[hintIdx % searchHints.length];

  return (
    <>
      {/* Subtle page dim behind search panel (below bar z-50) */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-x-0 top-[60px] bottom-0 z-40 hidden bg-[#142438]/18 transition-opacity duration-200 lg:block"
        />
      )}

      <div ref={containerRef} className="relative hidden lg:block">
        <div
          onClick={() => {
            setOpen(true);
            inputRef.current?.focus();
          }}
          className={cn(
            "relative flex h-[40px] items-center gap-2 rounded-full bg-[#F2F4F7] px-3.5 transition-[width,background-color,box-shadow] duration-300 ease-out",
            open
              ? "w-[310px] bg-white shadow-[0_0_0_2px_#0033B8] xl:w-[350px]"
              : "w-[230px] cursor-text hover:bg-[#ECEFF3] xl:w-[290px]",
          )}
        >
          <LuSearch
            aria-hidden
            className={cn(
              "size-[18px] shrink-0 transition-colors",
              open ? "text-[#0033B8]" : "text-[#4A5B73]",
            )}
          />

          <div className="relative flex-1 overflow-hidden">
            <input
              ref={inputRef}
              type="search"
              role="combobox"
              aria-expanded={open}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-label="Search products, services, and shop"
              value={search.query}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                search.setQuery(e.target.value);
                if (!open) setOpen(true);
              }}
              onKeyDown={handleInputKeyDown}
              placeholder={open ? navbarSearchCopy.placeholder : ""}
              className="w-full bg-transparent text-[13.5px] font-medium text-[#142438] placeholder:text-[#8A96A5] outline-none [&::-webkit-search-cancel-button]:hidden"
            />

            {/* Rolling hint overlay when closed and empty */}
            {!open && !search.query && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center overflow-hidden text-[13.5px] text-[#64748B]"
              >
                <span className="truncate xl:hidden">Search</span>
                <span className="hidden truncate xl:inline">
                  Search{" "}
                  {reducedMotion ? (
                    <span>&ldquo;{searchHints[0]}&rdquo;</span>
                  ) : (
                    <span
                      key={currentHint}
                      className="nav3-hint-in inline-block font-medium text-[#4A5B73]"
                    >
                      &ldquo;{currentHint}&rdquo;
                    </span>
                  )}
                </span>
              </span>
            )}
          </div>

          {open && search.query ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                search.setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#EEF1F5] hover:text-[#142438]"
            >
              <LuX aria-hidden className="size-3.5" />
            </button>
          ) : open ? (
            <kbd className="inline-flex shrink-0 items-center rounded-[6px] border border-[#D9DFE6] bg-white px-1.5 py-0.5 font-sans text-[11px] font-semibold text-[#64748B]">
              Esc
            </kbd>
          ) : (
            <kbd className="hidden shrink-0 items-center rounded-[6px] border border-[#D9DFE6] bg-white px-1.5 py-0.5 font-sans text-[11px] font-semibold text-[#64748B] xl:inline-flex">
              /
            </kbd>
          )}
        </div>

        {open && (
          <SearchPanel
            id={listboxId}
            query={search.query}
            hasQuery={search.hasQuery}
            results={search.results}
            loading={search.loading}
            error={search.error}
            recent={search.recent}
            activeIndex={search.activeIndex}
            onActiveIndexChange={search.setActiveIndex}
            onPickQuery={(val) => {
              search.setQuery(val);
              search.saveRecent(val);
              inputRef.current?.focus();
            }}
            onRemoveRecent={search.removeRecent}
            onNavigate={handleNavigate}
            onRetry={search.retry}
          />
        )}
      </div>
    </>
  );
}

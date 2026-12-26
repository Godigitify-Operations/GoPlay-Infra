"use client";

import { useEffect } from "react";
import { LuX } from "react-icons/lu";

import { startLenis, stopLenis } from "@/components/motion/smooth-scroll";
import { placeOptions, type Place } from "@/content/products";
import type { ProductFilterState } from "@/lib/products-filter";
import { cn } from "@/lib/utils";

type FilterSheetProps = {
  open: boolean;
  filter: ProductFilterState;
  onChange: (next: ProductFilterState) => void;
  onClear: () => void;
  onClose: () => void;
};

/**
 * Mobile bottom filter sheet.
 * Rule: NO product counts anywhere ("Show products" instead of "Show N products").
 */
export function FilterSheet({
  open,
  filter,
  onChange,
  onClear,
  onClose,
}: FilterSheetProps) {
  useEffect(() => {
    if (!open) return;
    stopLenis();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      startLenis();
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const togglePlace = (place: Place) => {
    const exists = filter.places.includes(place);
    const places = exists
      ? filter.places.filter((p) => p !== place)
      : [...filter.places, place];
    onChange({ ...filter, places });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-[#0B1626]/40 backdrop-blur-[2px] lg:hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Filter products"
        data-lenis-prevent
        className="animate-in slide-in-from-bottom-4 duration-300 w-full rounded-t-[26px] bg-white pb-6 pt-3 shadow-[0_-18px_48px_rgba(11,22,38,0.22)]"
      >
        {/* Drag handle */}
        <span
          aria-hidden="true"
          className="mx-auto mb-3 block h-1 w-10 rounded-full bg-[#D5DBE1]"
        />

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ECEFE9] px-5 pb-3.5">
          <h2 className="text-[18px] font-bold text-[#142438]">Filters</h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClear}
              className="text-[13.5px] font-semibold text-[#0033B8]"
            >
              Clear
            </button>
            <button
              type="button"
              aria-label="Close filters"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F1] text-[#142438]"
            >
              <LuX className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-col gap-5 px-5 py-5">
          {/* Where will it go (multi) */}
          <div>
            <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.1em] text-[#5A6B80]">
              Where will it go
            </p>
            <div className="flex flex-wrap gap-2">
              {placeOptions.map((opt) => {
                const selected = filter.places.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => togglePlace(opt.value)}
                    className={cn(
                      "inline-flex h-9 items-center rounded-full border px-3.5 text-[13px] font-semibold transition-colors",
                      selected
                        ? "border-[#142438] bg-[#142438] text-white"
                        : "border-[#DCE2DF] bg-white text-[#142438]",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Indoor / Outdoor */}
          <div>
            <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.1em] text-[#5A6B80]">
              Indoor / Outdoor
            </p>
            <div className="inline-flex rounded-full bg-[#F1F3F0] p-1">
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
                  onClick={() => onChange({ ...filter, setting: opt.value })}
                  className={cn(
                    "h-9 rounded-full px-4 text-[13px] font-semibold transition-colors",
                    filter.setting === opt.value
                      ? "bg-white text-[#142438] shadow-xs"
                      : "text-[#5A6B80]",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* How to buy */}
          <div>
            <p className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.1em] text-[#5A6B80]">
              How to buy
            </p>
            <div className="inline-flex rounded-full bg-[#F1F3F0] p-1">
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
                  onClick={() => onChange({ ...filter, buy: opt.value })}
                  className={cn(
                    "h-9 rounded-full px-4 text-[13px] font-semibold transition-colors",
                    filter.buy === opt.value
                      ? "bg-white text-[#142438] shadow-xs"
                      : "text-[#5A6B80]",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky submit (NO count) */}
        <div className="px-5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#142438] text-[15px] font-semibold text-white"
          >
            Show products
          </button>
        </div>
      </div>
    </div>
  );
}

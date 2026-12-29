"use client";

import { useState } from "react";
import { LuMinus, LuPlus, LuSlidersHorizontal } from "react-icons/lu";

import { cn } from "@/lib/utils";

import {
  COLOUR_OPTIONS,
  PERS_OPTIONS,
  SIZE_OPTIONS,
  USE_OPTIONS,
} from "../../filter";
import type {
  ShopCategoryMeta,
  ShopColourKey,
  ShopFilterState,
  ShopPersonalisationKey,
  ShopSize,
  ShopUseTag,
} from "../../types";

type ShopFiltersProps = {
  meta: ShopCategoryMeta;
  filters: ShopFilterState;
  bounds: { min: number; max: number; hasPricedItems: boolean };
  availablePers: readonly ShopPersonalisationKey[];
  onUpdate: (patch: Partial<ShopFilterState>) => void;
  onClearAll: () => void;
  onOpenSizeGuide?: () => void;
  /** Compact mode hides the top sticky wrapper when rendered inside the mobile bottom sheet. */
  inSheet?: boolean;
};

function FilterGroup({
  legend,
  defaultOpen = true,
  children,
}: {
  legend: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <fieldset className="border-t border-[#EDF1F5] py-3.5 first:border-t-0 first:pt-1">
      <div className="flex items-center justify-between gap-2">
        <legend className="text-[13.5px] font-extrabold text-[#142438]">
          {legend}
        </legend>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label={`${open ? "Collapse" : "Expand"} ${legend}`}
          className="inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#F2F5F9] hover:text-[#142438]"
        >
          {open ? (
            <LuMinus aria-hidden className="size-3.5" />
          ) : (
            <LuPlus aria-hidden className="size-3.5" />
          )}
        </button>
      </div>

      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-250 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="pt-2.5">{children}</div>
        </div>
      </div>
    </fieldset>
  );
}

export function ShopFilters({
  meta,
  filters,
  bounds,
  availablePers,
  onUpdate,
  onClearAll,
  onOpenSizeGuide,
  inSheet = false,
}: ShopFiltersProps) {
  const typeOptions = meta.typeChips.filter((c) => !c.href && c.value !== "");
  const showSizes = meta.slug === "t-shirts";
  const persOptions = PERS_OPTIONS.filter((opt) =>
    availablePers.includes(opt.key),
  );

  const curMin = filters.minPrice ?? bounds.min;
  const curMax = filters.maxPrice ?? bounds.max;
  const span = Math.max(bounds.max - bounds.min, 50);
  const minPct = Math.max(0, Math.min(100, ((curMin - bounds.min) / span) * 100));
  const maxPct = Math.max(0, Math.min(100, ((curMax - bounds.min) / span) * 100));

  function toggleSize(size: ShopSize) {
    const next = filters.sizes.includes(size)
      ? filters.sizes.filter((s) => s !== size)
      : [...filters.sizes, size];
    onUpdate({ sizes: next, page: 1 });
  }

  function toggleColour(colour: ShopColourKey) {
    const next = filters.colours.includes(colour)
      ? filters.colours.filter((c) => c !== colour)
      : [...filters.colours, colour];
    onUpdate({ colours: next, page: 1 });
  }

  function toggleUse(useKey: ShopUseTag) {
    const next = filters.uses.includes(useKey)
      ? filters.uses.filter((u) => u !== useKey)
      : [...filters.uses, useKey];
    onUpdate({ uses: next, page: 1 });
  }

  function togglePers(persKey: ShopPersonalisationKey) {
    const next = filters.personalisation.includes(persKey)
      ? filters.personalisation.filter((p) => p !== persKey)
      : [...filters.personalisation, persKey];
    onUpdate({ personalisation: next, page: 1 });
  }

  return (
    <form
      aria-label="Product filters"
      onSubmit={(e) => e.preventDefault()}
      className={cn(
        inSheet
          ? "flex flex-col"
          : "rounded-[20px] border border-[#E6ECF2] bg-white p-4",
      )}
    >
      {!inSheet && (
        <div className="mb-2 flex items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2">
            <LuSlidersHorizontal
              aria-hidden="true"
              className="size-4 text-[#142438]"
            />
            <span className="text-[15px] font-extrabold text-[#142438]">
              Filters
            </span>
          </div>
          <button
            type="button"
            onClick={onClearAll}
            className="cursor-pointer text-[12.5px] font-bold text-[#0033B8] hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Type (single choice, synced with CategoryChips) */}
      {typeOptions.length > 0 && (
        <FilterGroup legend="Type">
          <div className="flex flex-col gap-1.5">
            {typeOptions.map((opt) => {
              const checked = filters.type === opt.value;
              return (
                <label
                  key={opt.value}
                  className="flex min-h-[34px] cursor-pointer items-center gap-2.5 rounded-[8px] px-1 text-[13.5px] font-medium text-[#142438] hover:bg-[#F5F7FA]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      onUpdate({
                        type: checked ? "" : opt.value,
                        page: 1,
                      })
                    }
                    className="size-4 rounded border-[#CBD5E1] accent-[#142438]"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </FilterGroup>
      )}

      {/* Size (T-shirts only) */}
      {showSizes && (
        <FilterGroup legend="Size">
          <div className="grid grid-cols-5 gap-1.5">
            {SIZE_OPTIONS.map((sz) => {
              const active = filters.sizes.includes(sz);
              return (
                <label
                  key={sz}
                  className={cn(
                    "flex h-10 cursor-pointer items-center justify-center rounded-[10px] border text-[12.5px] font-bold transition-colors",
                    active
                      ? "border-[#142438] bg-[#142438] text-white"
                      : "border-[#DCE3EA] bg-white text-[#142438] hover:border-[#142438]",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggleSize(sz)}
                    className="sr-only"
                  />
                  <span>{sz}</span>
                </label>
              );
            })}
          </div>
          <p className="mt-2.5 text-[11.5px] leading-snug text-[#64748B]">
            Kids sizes (4–6 to 13–14) are on each kids product.{" "}
            {onOpenSizeGuide && (
              <button
                type="button"
                onClick={onOpenSizeGuide}
                className="cursor-pointer font-bold text-[#0033B8] hover:underline"
              >
                Size guide
              </button>
            )}
          </p>
        </FilterGroup>
      )}

      {/* Colour swatches */}
      <FilterGroup legend="Colour">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {COLOUR_OPTIONS.map((col) => {
            const active = filters.colours.includes(col.key);
            const isWhite = col.key === "white";
            return (
              <label
                key={col.key}
                className="flex cursor-pointer flex-col items-center gap-1"
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleColour(col.key)}
                  className="sr-only"
                />
                <span
                  style={{ backgroundColor: col.hex }}
                  className={cn(
                    "size-7 rounded-full transition-transform duration-200",
                    isWhite && "border border-[#CBD5E1]",
                    active
                      ? "scale-105 ring-2 ring-white ring-offset-2 ring-offset-[#0033B8]"
                      : "hover:scale-105",
                  )}
                />
                <span
                  className={cn(
                    "text-[11px] font-medium",
                    active ? "font-bold text-[#0033B8]" : "text-[#4A5B73]",
                  )}
                >
                  {col.label}
                </span>
              </label>
            );
          })}
        </div>
      </FilterGroup>

      {/* Price (dual-handle slider + rupee boxes; hidden if no priced items) */}
      {bounds.hasPricedItems && (
        <FilterGroup legend="Price">
          <div className="px-1 pt-2 pb-1">
            <div className="relative flex h-6 items-center">
              <div className="h-[3px] w-full rounded-full bg-[#DCE3EA]" />
              <div
                aria-hidden="true"
                className="absolute h-[3px] rounded-full bg-[#0033B8]"
                style={{
                  left: `${minPct}%`,
                  right: `${100 - maxPct}%`,
                }}
              />
              <input
                type="range"
                role="slider"
                aria-label="Minimum price"
                aria-valuemin={bounds.min}
                aria-valuemax={bounds.max}
                aria-valuenow={curMin}
                aria-valuetext={`₹${curMin}`}
                min={bounds.min}
                max={bounds.max}
                step={50}
                value={curMin}
                onChange={(e) => {
                  const val = Math.min(Number(e.target.value), curMax - 50);
                  onUpdate({
                    minPrice: val <= bounds.min ? null : val,
                    page: 1,
                  });
                }}
                className="shop-range-input pointer-events-none absolute inset-0 w-full appearance-none bg-transparent"
              />
              <input
                type="range"
                role="slider"
                aria-label="Maximum price"
                aria-valuemin={bounds.min}
                aria-valuemax={bounds.max}
                aria-valuenow={curMax}
                aria-valuetext={`₹${curMax}`}
                min={bounds.min}
                max={bounds.max}
                step={50}
                value={curMax}
                onChange={(e) => {
                  const val = Math.max(Number(e.target.value), curMin + 50);
                  onUpdate({
                    maxPrice: val >= bounds.max ? null : val,
                    page: 1,
                  });
                }}
                className="shop-range-input pointer-events-none absolute inset-0 w-full appearance-none bg-transparent"
              />
            </div>

            <div className="mt-3 flex items-center gap-2">
              <label className="flex flex-1 items-center gap-1 rounded-[10px] border border-[#DCE3EA] bg-white px-2.5 py-1.5 text-[13px] focus-within:border-[#0033B8]">
                <span className="text-[#8A96A5]">₹</span>
                <input
                  type="number"
                  aria-label="Minimum price in rupees"
                  min={bounds.min}
                  max={curMax}
                  step={50}
                  value={curMin}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (!Number.isFinite(num)) return;
                    onUpdate({
                      minPrice: num <= bounds.min ? null : Math.min(num, curMax),
                      page: 1,
                    });
                  }}
                  className="w-full bg-transparent font-semibold text-[#142438] outline-none tabular-nums"
                />
              </label>
              <span className="text-[12px] text-[#8A96A5]">to</span>
              <label className="flex flex-1 items-center gap-1 rounded-[10px] border border-[#DCE3EA] bg-white px-2.5 py-1.5 text-[13px] focus-within:border-[#0033B8]">
                <span className="text-[#8A96A5]">₹</span>
                <input
                  type="number"
                  aria-label="Maximum price in rupees"
                  min={curMin}
                  max={bounds.max}
                  step={50}
                  value={curMax}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (!Number.isFinite(num)) return;
                    onUpdate({
                      maxPrice: num >= bounds.max ? null : Math.max(num, curMin),
                      page: 1,
                    });
                  }}
                  className="w-full bg-transparent font-semibold text-[#142438] outline-none tabular-nums"
                />
              </label>
            </div>
          </div>
        </FilterGroup>
      )}

      {/* Availability switch */}
      <FilterGroup legend="Availability">
        <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-3">
          <span className="text-[13.5px] font-semibold text-[#142438]">
            In stock only
          </span>
          <span className="relative inline-flex h-[24px] w-[42px] shrink-0 items-center">
            <input
              type="checkbox"
              role="switch"
              checked={filters.inStockOnly}
              onChange={(e) =>
                onUpdate({ inStockOnly: e.target.checked, page: 1 })
              }
              className="peer sr-only"
            />
            <span className="absolute inset-0 rounded-full bg-[#CBD5E1] transition-colors duration-200 peer-checked:bg-[#1B9800] peer-focus-visible:ring-2 peer-focus-visible:ring-[#0033B8] peer-focus-visible:ring-offset-2" />
            <span className="relative left-[3px] size-[18px] rounded-full bg-white shadow-xs transition-transform duration-200 peer-checked:translate-x-[18px]" />
          </span>
        </label>
      </FilterGroup>

      {/* Use */}
      <FilterGroup legend="Use">
        <div className="flex flex-col gap-1.5">
          {USE_OPTIONS.map((opt) => (
            <label
              key={opt.key}
              className="flex min-h-[34px] cursor-pointer items-center gap-2.5 rounded-[8px] px-1 text-[13.5px] font-medium text-[#142438] hover:bg-[#F5F7FA]"
            >
              <input
                type="checkbox"
                checked={filters.uses.includes(opt.key)}
                onChange={() => toggleUse(opt.key)}
                className="size-4 rounded border-[#CBD5E1] accent-[#142438]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </FilterGroup>

      {/* Personalisation (hidden if none apply to this category) */}
      {persOptions.length > 0 && (
        <FilterGroup legend="Personalisation">
          <div className="flex flex-col gap-1.5">
            {persOptions.map((opt) => (
              <label
                key={opt.key}
                className="flex min-h-[34px] cursor-pointer items-center gap-2.5 rounded-[8px] px-1 text-[13.5px] font-medium text-[#142438] hover:bg-[#F5F7FA]"
              >
                <input
                  type="checkbox"
                  checked={filters.personalisation.includes(opt.key)}
                  onChange={() => togglePers(opt.key)}
                  className="size-4 rounded border-[#CBD5E1] accent-[#142438]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </FilterGroup>
      )}
    </form>
  );
}

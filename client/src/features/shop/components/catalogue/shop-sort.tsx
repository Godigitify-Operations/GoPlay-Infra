"use client";

import { useEffect, useRef, useState } from "react";
import { LuArrowUpDown, LuCheck, LuChevronDown, LuX } from "react-icons/lu";

import { cn } from "@/lib/utils";

import { SORT_OPTIONS } from "../../filter";
import type { ShopSortKey } from "../../types";

type ShopSortProps = {
  value: ShopSortKey;
  onChange: (value: ShopSortKey) => void;
};

export function ShopSort({ value, onChange }: ShopSortProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const activeLabel =
    SORT_OPTIONS.find((opt) => opt.key === value)?.label ?? "Popular";

  useEffect(() => {
    if (!open) return;

    function onPointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative hidden lg:block">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#DCE3EA] bg-white px-4 text-[13.5px] font-medium text-[#142438] transition-colors hover:border-[#94A3B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
      >
        <LuArrowUpDown aria-hidden className="size-3.5 text-[#4A5B73]" />
        <span className="text-[#64748B]">Sort:</span>
        <span className="font-bold text-[#142438]">{activeLabel}</span>
        <LuChevronDown
          aria-hidden
          className={cn(
            "size-4 text-[#4A5B73] transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Sort products"
          className="shop-sort-in absolute right-0 z-30 mt-2 w-[220px] rounded-[16px] border border-[#E3E9EF] bg-white p-1.5 shadow-[0_18px_40px_-16px_rgba(20,36,56,0.28)]"
        >
          {SORT_OPTIONS.map((opt) => {
            const selected = opt.key === value;
            return (
              <li key={opt.key} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.key);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex h-10 w-full cursor-pointer items-center justify-between rounded-[10px] px-3 text-left text-[13.5px] transition-colors",
                    selected
                      ? "bg-[#EEF3FD] font-bold text-[#0033B8]"
                      : "font-medium text-[#142438] hover:bg-[#F5F7FA]",
                  )}
                >
                  <span>{opt.label}</span>
                  {selected && (
                    <LuCheck
                      aria-hidden="true"
                      className="size-4 text-[#0033B8]"
                      strokeWidth={2.5}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

type MobileSortSheetProps = {
  open: boolean;
  value: ShopSortKey;
  onChange: (value: ShopSortKey) => void;
  onClose: () => void;
};

export function MobileSortSheet({
  open,
  value,
  onChange,
  onClose,
}: MobileSortSheetProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Sort products"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="shop-scrim-in fixed inset-0 bg-[#142438]/45"
      />
      <div className="shop-sheet-in relative z-10 w-full rounded-t-[24px] bg-white px-4 pt-3 pb-6 shadow-2xl">
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#CBD5E1]"
        />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[17px] font-extrabold text-[#142438]">Sort by</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sort menu"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#F2F5F9]"
          >
            <LuX aria-hidden className="size-4.5" />
          </button>
        </div>

        <ul role="listbox" aria-label="Sort options" className="flex flex-col gap-1">
          {SORT_OPTIONS.map((opt) => {
            const selected = opt.key === value;
            return (
              <li key={opt.key} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.key);
                    onClose();
                  }}
                  className={cn(
                    "flex h-12 w-full cursor-pointer items-center justify-between rounded-[12px] px-3.5 text-left text-[15px]",
                    selected
                      ? "bg-[#EEF3FD] font-bold text-[#0033B8]"
                      : "font-medium text-[#142438] hover:bg-[#F5F7FA]",
                  )}
                >
                  <span>{opt.label}</span>
                  {selected && (
                    <LuCheck
                      aria-hidden="true"
                      className="size-4.5 text-[#0033B8]"
                      strokeWidth={2.5}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

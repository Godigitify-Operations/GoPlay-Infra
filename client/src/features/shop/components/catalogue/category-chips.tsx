"use client";

import Image from "next/image";
import Link from "next/link";
import { LuSparkles } from "react-icons/lu";

import { cn } from "@/lib/utils";

import type { ShopTypeChip } from "../../types";

type CategoryChipsProps = {
  chips: readonly ShopTypeChip[];
  activeType: string;
  onSelectType: (value: string) => void;
};

export function CategoryChips({
  chips,
  activeType,
  onSelectType,
}: CategoryChipsProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter by product type"
      className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {chips.map((chip) => {
        const isActive = !chip.href && chip.value === activeType;
        const inner = (
          <>
            <span
              style={{
                backgroundColor: isActive ? "rgba(255,255,255,0.16)" : chip.tint,
              }}
              className="relative flex size-[40px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] sm:size-[44px]"
            >
              {chip.image ? (
                <Image
                  src={chip.image}
                  alt=""
                  fill
                  sizes="44px"
                  className="object-contain p-1"
                />
              ) : (
                <LuSparkles
                  aria-hidden="true"
                  className={cn(
                    "size-4.5",
                    isActive ? "text-white" : "text-[#142438]",
                  )}
                />
              )}
            </span>
            <span className="pr-1.5 text-[13.5px] font-bold whitespace-nowrap sm:text-[14px]">
              {chip.label}
            </span>
          </>
        );

        const sharedClass = cn(
          "inline-flex h-[52px] shrink-0 items-center gap-2.5 rounded-[16px] border px-1.5 transition-[background-color,border-color,color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:h-[56px]",
          isActive
            ? "border-[#142438] bg-[#142438] text-white"
            : "border-[#DCE3EA] bg-white text-[#142438] hover:border-[#142438]",
        );

        if (chip.href) {
          return (
            <Link key={chip.value} href={chip.href} className={sharedClass}>
              {inner}
            </Link>
          );
        }

        return (
          <button
            key={chip.value || "all"}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectType(chip.value)}
            className={cn(sharedClass, "cursor-pointer")}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}

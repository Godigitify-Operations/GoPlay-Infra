"use client";

import Link from "next/link";
import { type PointerEventHandler, useState } from "react";
import { LuChevronRight } from "react-icons/lu";

import { routes } from "@/config/routes";
import type { IndustryNavItem } from "@/lib/api/industries";

import { MenuHelpCard } from "../mega-menu/menu-help-card";
import { MenuPromoCard } from "../mega-menu/menu-promo-card";

type IndustriesMenuProps = {
  id: string;
  items: readonly IndustryNavItem[];
  onPointerEnter: PointerEventHandler;
  onPointerLeave: PointerEventHandler;
  onClose: () => void;
};

export function IndustriesMenu({
  id,
  items,
  onPointerEnter,
  onPointerLeave,
  onClose,
}: IndustriesMenuProps) {
  const [hoveredIdx, setHoveredIdx] = useState(0);

  if (items.length === 0) return null;

  const activeIdx = hoveredIdx < items.length ? hoveredIdx : 0;
  const active = items[activeIdx];

  return (
    <div
      id={id}
      role="region"
      aria-label="Industries menu"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="animate-in fade-in-0 slide-in-from-top-1 absolute inset-x-6 top-full z-50 mx-auto mt-2.5 hidden max-h-[calc(100dvh-7.5rem)] max-w-[1280px] gap-7 overflow-y-auto rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_24px_60px_-12px_rgba(11,15,25,0.16),0_4px_16px_-4px_rgba(11,15,25,0.06)] duration-150 lg:flex"
    >
      {/* Left rail — matches MegaMenu left column */}
      <div className="flex w-60 shrink-0 flex-col border-r border-[#E5E7EB] pr-5">
        <div className="flex flex-col gap-1.5 border-l-2 border-[#0B0F19] py-3 pr-3 pl-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[16px] font-semibold text-[#0B0F19]">
              Industries
            </span>
            <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1E3A8A]">
              {items.length} spaces
            </span>
          </div>
          <p className="text-[13px] leading-relaxed text-[#64748B]">
            Sports grounds, courts and play zones tailored for every type of
            property.
          </p>
        </div>

        <MenuHelpCard />
      </div>

      {/* Middle list — matches MenuGroups layout & styling */}
      <div
        className="flex min-w-0 flex-1 flex-col"
        onMouseLeave={() => setHoveredIdx(0)}
      >
        <div className="flex flex-col gap-2">
          <h3 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] text-[#64748B] uppercase">
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-[#0033B8]"
            />
            Who we build for
          </h3>

          <ul className="grid grid-cols-2 gap-x-8 gap-y-1">
            {items.map((item, idx) => (
              <li key={item.slug}>
                <Link
                  href={routes.public.industry(item.slug)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onClick={onClose}
                  className="group/item flex items-center justify-between gap-3 py-2.5 text-[14px] font-normal text-[#1E293B] transition-colors hover:text-[#0B0F19]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate font-medium">{item.name}</span>
                  </span>
                  <LuChevronRight
                    aria-hidden
                    className="size-3.5 shrink-0 stroke-[1.6] text-[#CBD5E1] transition-all group-hover/item:translate-x-0.5 group-hover/item:text-[#64748B]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto border-t border-[#E5E7EB] pt-4">
          <Link
            href={routes.public.industries}
            onClick={onClose}
            className="group/all inline-flex items-center gap-2 text-[14px] font-semibold text-[#1E3A8A] transition-colors hover:text-[#0B0F19]"
          >
            <span>All industries ({items.length})</span>
            <span
              aria-hidden
              className="inline-block transition-transform group-hover/all:translate-x-0.5"
            >
              &rarr;
            </span>
          </Link>
        </div>
      </div>

      {/* Right preview card — reuses MenuPromoCard directly */}
      <MenuPromoCard
        badge={`Industry ${String(activeIdx + 1).padStart(2, "0")}`}
        title={active.name}
        subtitle={active.line}
        button={`Explore ${active.shortName}`}
        href={routes.public.industry(active.slug)}
        image={active.cardImage}
      />
    </div>
  );
}

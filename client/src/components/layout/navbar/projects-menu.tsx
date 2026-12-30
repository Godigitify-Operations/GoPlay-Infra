"use client";

import Link from "next/link";
import { type PointerEventHandler, useState } from "react";
import { LuChevronRight } from "react-icons/lu";

import { routes } from "@/config/routes";
import type { ProjectNavPayload } from "@/lib/api/projects";

import { MenuHelpCard } from "../mega-menu/menu-help-card";
import { MenuPromoCard } from "../mega-menu/menu-promo-card";

type ProjectsMenuProps = {
  id: string;
  payload: ProjectNavPayload;
  onPointerEnter: PointerEventHandler;
  onPointerLeave: PointerEventHandler;
  onClose: () => void;
};

export function ProjectsMenu({
  id,
  payload,
  onPointerEnter,
  onPointerLeave,
  onClose,
}: ProjectsMenuProps) {
  const [hoveredIdx, setHoveredIdx] = useState(0);

  const items = payload.items;
  if (items.length === 0) return null;

  const activeIdx = hoveredIdx < items.length ? hoveredIdx : 0;
  const active = items[activeIdx];

  return (
    <div
      id={id}
      role="region"
      aria-label="Projects menu"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="animate-in fade-in-0 slide-in-from-top-1 absolute inset-x-6 top-full z-50 mx-auto mt-2.5 hidden max-h-[calc(100dvh-7.5rem)] max-w-[1280px] gap-7 overflow-y-auto rounded-2xl border border-black/[0.06] bg-white p-6 shadow-[0_24px_60px_-12px_rgba(11,15,25,0.16),0_4px_16px_-4px_rgba(11,15,25,0.06)] duration-150 lg:flex"
    >
      {/* Left rail — matches MegaMenu & IndustriesMenu */}
      <div className="flex w-60 shrink-0 flex-col border-r border-[#E5E7EB] pr-5">
        <div className="flex flex-col gap-1.5 border-l-2 border-[#0B0F19] py-3 pr-3 pl-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[16px] font-semibold text-[#0B0F19]">
              Projects
            </span>
            <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1E3A8A]">
              Featured
            </span>
          </div>
          <p className="text-[13px] leading-relaxed text-[#64748B]">
            Real courts, turfs, tracks and play areas planned, built and handed
            over across India.
          </p>
        </div>

        <MenuHelpCard />
      </div>

      {/* Middle list — 2-col featured projects + BROWSE BY chips */}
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
            Featured grounds
          </h3>

          <ul className="grid grid-cols-2 gap-x-8 gap-y-1">
            {items.map((item, idx) => (
              <li key={item.slug}>
                <Link
                  href={routes.public.project(item.slug)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onClick={onClose}
                  className="group/item flex items-center justify-between gap-3 py-2 text-[14px] text-[#1E293B] transition-colors hover:text-[#0B0F19]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-[#94A3B8] tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate font-semibold">{item.name}</span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1.5 pl-[22px] text-[12px] text-[#64748B]">
                      <span
                        aria-hidden="true"
                        className="size-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.industry.color }}
                      />
                      <span className="truncate">
                        {`${item.industry.short} · ${item.city}`}
                      </span>
                    </p>
                  </div>
                  <LuChevronRight
                    aria-hidden
                    className="size-3.5 shrink-0 stroke-[1.6] text-[#CBD5E1] transition-all group-hover/item:translate-x-0.5 group-hover/item:text-[#64748B]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* BROWSE BY chips */}
        {payload.industries.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[10.5px] font-bold tracking-[0.12em] text-[#8A96A5] uppercase">
              Browse by
            </span>
            {payload.industries.map((ind) => (
              <Link
                key={ind.slug}
                href={`${routes.public.projects}?industry=${encodeURIComponent(ind.slug)}`}
                onClick={onClose}
                className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F8FAFC] px-3 text-[12px] font-semibold text-[#142438] transition-colors hover:border-[#0033B8] hover:text-[#0033B8]"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: ind.color }}
                />
                <span>{ind.short}</span>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-auto border-t border-[#E5E7EB] pt-4">
          <Link
            href={routes.public.projects}
            onClick={onClose}
            className="group/all inline-flex items-center gap-2 text-[14px] font-semibold text-[#1E3A8A] transition-colors hover:text-[#0B0F19]"
          >
            <span>All projects</span>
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
        badge="Featured"
        title={active.name}
        subtitle={`${String(activeIdx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")} · ${active.city}`}
        button="View project"
        href={routes.public.project(active.slug)}
        image={active.cover}
      />
    </div>
  );
}

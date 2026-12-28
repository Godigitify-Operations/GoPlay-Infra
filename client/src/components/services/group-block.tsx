"use client";

import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { LuArrowRight } from "react-icons/lu";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import type { ServiceGroupConfig, ServiceRecord } from "@/content/services";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { add } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";

import { ServiceCard, type ServiceCardLayout } from "./service-card";

type ServicesGroupBlockProps = {
  group: ServiceGroupConfig;
  index: number;
  total: number;
};

type ServiceRow = {
  layout: ServiceCardLayout;
  items: { service: ServiceRecord; number: string }[];
};

/**
 * Splits a group's services into balanced magazine rows on desktop:
 * 7 -> 3 + 2 + 2 | 4 -> 2 + 2 | 2 -> 2 | 1 -> full width
 */
function buildBalancedRows(services: readonly ServiceRecord[]): ServiceRow[] {
  const numbered = services.map((service, i) => ({
    service,
    number: String(i + 1).padStart(2, "0"),
  }));

  const count = numbered.length;
  if (count === 1) {
    return [{ layout: "full", items: numbered }];
  }
  if (count === 7) {
    return [
      { layout: "row-3", items: numbered.slice(0, 3) },
      { layout: "row-2", items: numbered.slice(3, 5) },
      { layout: "row-2", items: numbered.slice(5, 7) },
    ];
  }

  const rows: ServiceRow[] = [];
  let cursor = 0;
  while (cursor < count) {
    const remaining = count - cursor;
    const take = remaining === 3 ? 3 : remaining >= 2 ? 2 : 1;
    const layout: ServiceCardLayout =
      take === 3 ? "row-3" : take === 2 ? "row-2" : "full";
    rows.push({ layout, items: numbered.slice(cursor, cursor + take) });
    cursor += take;
  }
  return rows;
}

export function ServicesGroupBlock({
  group,
  index,
  total,
}: ServicesGroupBlockProps) {
  const blockRef = useRef<HTMLElement>(null);
  const rows = buildBalancedRows(group.services);
  const indexLabel = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  // Header & wiping rule via shared useReveal system (respects top 68%/75% arrival & reduced motion)
  useReveal(blockRef, {
    build: (tl, q) => {
      add(
        tl,
        q("[data-srv-head]"),
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
        0,
      );
      add(
        tl,
        q("[data-srv-rule]"),
        { scaleX: 0, transformOrigin: "0% 50%" },
        {
          scaleX: 1,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform",
        },
        0.08,
      );
    },
  });

  // Batched 60ms card rise once per page view
  useGSAP(
    () => {
      const scope = blockRef.current;
      if (!scope || getMotionMode() === "reduced") return;

      const cards = Array.from(
        scope.querySelectorAll<HTMLElement>("[data-service-card]"),
      );
      if (!cards.length) return;

      gsap.set(cards, { y: 26, opacity: 0 });

      ScrollTrigger.batch(cards, {
        start: "top 76%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.06,
            ease: "power3.out",
            overwrite: true,
            clearProps: "transform,opacity",
          });
        },
      });
    },
    { scope: blockRef },
  );

  return (
    <section
      ref={blockRef}
      data-reveal-section
      id={`group-${group.key}`}
      aria-labelledby={`service-group-heading-${group.key}`}
      className="scroll-mt-24"
    >
      {/* Group header */}
      <div
        data-srv-head
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="text-[11px] font-bold tracking-[0.14em] text-[#7B8794] tabular-nums">
            {indexLabel}
          </p>
          <h2
            id={`service-group-heading-${group.key}`}
            className="mt-1 flex items-center gap-2.5 text-[24px] leading-[1.08] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[30px] lg:text-[34px]"
          >
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-full"
              style={{ backgroundColor: group.dot }}
            />
            <span>{group.name}</span>
          </h2>
          <p className="mt-1.5 max-w-[580px] text-[14.5px] leading-[1.5] text-[#4A5B73] sm:text-[15.5px]">
            {group.intro}
          </p>
        </div>

        <Link
          href={group.ctaHref}
          className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#DDE2DC] bg-white px-4 py-2 text-[13.5px] font-bold text-[#142438] transition-colors hover:border-[#142438]/35 hover:bg-[#FAFBF9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:inline-flex"
        >
          <span>{group.ctaLabel}</span>
          <LuArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>

      {/* 2px coloured rule wiping in from left */}
      <div
        data-srv-rule
        aria-hidden="true"
        className="mt-3.5 h-[2px] w-full origin-left rounded-full"
        style={{ backgroundColor: group.dot }}
      />

      {/* Balanced rows (3+2+2, 2+2, 2, full) on desktop; 1 column on mobile */}
      <div className="mt-5 flex flex-col gap-4">
        {rows.map((row, rowIdx) => (
          <div
            key={`${group.key}-row-${rowIdx}`}
            className={
              row.layout === "row-3"
                ? "grid grid-cols-1 gap-4 lg:grid-cols-3"
                : row.layout === "row-2"
                  ? "grid grid-cols-1 gap-4 lg:grid-cols-2"
                  : "grid grid-cols-1 gap-4"
            }
          >
            {row.items.map(({ service, number }) => (
              <ServiceCard
                key={service.slug}
                service={service}
                group={group}
                number={number}
                layout={row.layout}
              />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

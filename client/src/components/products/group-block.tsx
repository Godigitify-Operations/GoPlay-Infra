"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { LuArrowRight } from "react-icons/lu";

import type { ProductGroupConfig, ProductRecord } from "@/content/products";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useReveal } from "@/lib/motion/use-reveal";

import { ProductCard } from "./product-card";
import { ShopStrip } from "./shop-strip";

type GroupBlockProps = {
  group: ProductGroupConfig;
  items: readonly ProductRecord[];
  showTags: boolean;
  onClearFilters: () => void;
};

/**
 * Repeated group section block for Products 03-07.
 * Rule: NO product counts in headings (only "16 sports" inside Sports intro copy).
 */
export function GroupBlock({
  group,
  items,
  showTags,
  onClearFilters,
}: GroupBlockProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Header reveal: rule wipes left->right, index/H2/intro rise.
  useReveal(sectionRef, {
    start: "top 82%",
    build: (tl, q) => {
      const rule = q("[data-gb='rule']");
      const head = q("[data-gb='head']");
      const shop = q("[data-pb-shop]");

      if (head.length) {
        tl.fromTo(
          head,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
          },
          0,
        );
      }
      if (rule.length) {
        tl.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.9,
            ease: "power3.out",
            transformOrigin: "0% 50%",
          },
          0.1,
        );
      }
      if (shop.length) {
        tl.fromTo(
          shop,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.35,
        );
      }
    },
  });

  // Row-by-row batched card rise (60ms stagger, once per page view).
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>("[data-pb-card]"));
    if (!cards.length) return;

    gsap.set(cards, { opacity: 0, y: 24 });

    const triggers = ScrollTrigger.batch(cards, {
      start: "top 88%",
      once: true,
      onEnter: (batch) => {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.58,
          stagger: 0.06,
          ease: "power3.out",
          overwrite: true,
        });
      },
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, [items.length]);

  return (
    <section
      ref={sectionRef}
      id={group.key}
      aria-labelledby={`group-heading-${group.key}`}
      className="scroll-mt-[128px]"
    >
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id={`group-heading-${group.key}`}
            data-gb="head"
            className="flex items-center gap-3 text-[30px] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#142438] sm:text-[38px] lg:text-[44px]"
          >
            <span
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 rounded-full"
              style={{ backgroundColor: group.dot }}
            />
            <span>{group.name}</span>
          </h2>

          <p
            data-gb="head"
            className="mt-2 max-w-[620px] text-[15px] leading-[1.52] text-[#4A5B73] sm:text-[17px]"
          >
            {group.intro}
          </p>
        </div>

        {/* Desktop white outline link button */}
        <Link
          data-gb="head"
          href={group.ctaHref}
          className="hidden h-10 shrink-0 items-center gap-2 rounded-full border border-[#DDE2DC] bg-white px-5 text-[13px] font-bold text-[#142438] shadow-[0_2px_6px_rgba(11,22,38,0.03)] transition-colors hover:border-[#142438] hover:bg-[#142438] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] sm:inline-flex"
        >
          <span>{group.ctaLabel}</span>
          <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* 2px full-width group-coloured rule */}
      <div
        data-gb="rule"
        aria-hidden="true"
        className="mt-4 h-[2px] w-full origin-left rounded-full"
        style={{ backgroundColor: group.dot }}
      />

      {/* Product grid (4 cols desktop / 2 cols mobile, left-aligned) */}
      {items.length > 0 ? (
        <div
          ref={gridRef}
          className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-4 lg:grid-cols-4"
        >
          {items.map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              group={group}
              showTags={showTags}
            />
          ))}
        </div>
      ) : (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-dashed border-[#D3DBD4] bg-white/70 px-5 py-6 text-[14.5px] text-[#4A5B73]">
          <span>Nothing in this group for these filters.</span>
          <button
            type="button"
            onClick={onClearFilters}
            className="font-bold text-[#0033B8] hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Shop strip rendered only after Merchandise */}
      {group.key === "merchandise" ? <ShopStrip /> : null}
    </section>
  );
}

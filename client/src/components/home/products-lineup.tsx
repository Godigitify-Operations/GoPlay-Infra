"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { LuArrowLeft, LuArrowRight, LuPackage } from "react-icons/lu";

import { productGroups, productsLineup } from "@/content/home";
import { Flip, gsap } from "@/lib/gsap";
import { defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

import { Odometer, rollOdometer } from "../shared/across-india/odometer";
import { ProductCard } from "./product-card";

const TABS = [
  { id: "all", name: "All", count: productsLineup.length },
  ...productGroups.map((g) => ({
    id: g.id,
    name: g.name,
    count: productsLineup.filter((p) => p.group === g.id).length,
  })),
];

export function ProductsLineup() {
  const root = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    moved: false,
  });

  const [tab, setTab] = useState<string>("all");
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);

  const list =
    tab === "all"
      ? productsLineup
      : productsLineup.filter((p) => p.group === tab);

  const activeTabLabel =
    TABS.find((t) => t.id === tab)?.name ?? "All";

  const updateTrackMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const ratio = maxScroll <= 2 ? 1 : el.scrollLeft / maxScroll;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft >= maxScroll - 4);

    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${Math.max(0.14, Math.min(1, ratio || 4 / Math.max(list.length, 4)))})`;
    }

    const cardStep = window.matchMedia("(min-width: 1024px)").matches ? 316 : 266;
    const estRightmost = Math.min(
      list.length,
      Math.max(1, Math.round((el.scrollLeft + el.clientWidth) / cardStep)),
    );
    setVisibleCount(estRightmost);
  }, [list.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateTrackMetrics);
    };

    updateTrackMetrics();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [updateTrackMetrics]);

  useReveal(root, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      const odo = q("[data-odo]")[0];
      if (odo) rollOdometer(tl, odo, 0.25);

      const cards = q("[data-card]").slice(0, 7);
      if (cards.length) {
        tl.fromTo(
          cards,
          { x: 60, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: "power3.out" },
          0.35,
        );
      }
    },
  });

  const { contextSafe } = useGSAP({ scope: root });

  const runFlip = contextSafe((state: Flip.FlipState) => {
    Flip.from(state, {
      duration: 0.5,
      ease: "power3.inOut",
      scale: true,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { x: 40, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: "power3.out" },
        ),
      onLeave: (els) =>
        gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.3 }),
    });
  });

  function changeTab(nextTab: string) {
    if (nextTab === tab) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTab(nextTab);
      requestAnimationFrame(() => {
        trackRef.current?.scrollTo({ left: 0 });
        updateTrackMetrics();
      });
      return;
    }

    const state = Flip.getState("[data-card]");
    setTab(nextTab);

    requestAnimationFrame(() => {
      trackRef.current?.scrollTo({ left: 0 });
      runFlip(state);
      updateTrackMetrics();
    });
  }

  function scrollTrack(dir: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    const step = isDesktop ? 3 * 316 : 266;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  // Desktop mouse drag to scroll horizontally (drag > 6px cancels link navigation)
  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      moved: false,
    };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragState.current.active) return;
    const el = trackRef.current;
    if (!el) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) dragState.current.moved = true;
    el.scrollLeft = dragState.current.startScroll - dx;
  }

  function onPointerUp() {
    dragState.current.active = false;
    // Allow click suppression to run before clearing moved flag
    setTimeout(() => {
      dragState.current.moved = false;
    }, 50);
  }

  function onCardClickCapture(e: React.MouseEvent<HTMLAnchorElement>) {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  return (
    <section
      ref={root}
      id="products"
      data-section="05"
      data-name="Products"
      data-theme="light"
      data-minute="24"
      data-reveal-section
      aria-labelledby="products-lineup-heading"
      className="overflow-x-clip bg-[#F5F7FA] py-14 md:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1328px] px-4 sm:px-6 lg:px-14">
        {/* Eyebrow with Turf Green diamond */}
        <p
          data-reveal="eyebrow"
          className="inline-flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.14em] text-[#3A5B74] uppercase"
        >
          <span
            aria-hidden="true"
            className="inline-block size-2 rotate-45 rounded-[2px] bg-[#1B9800]"
          />
          <span>05 · Products</span>
        </p>

        {/* Giant 26 odometer + stacked H2 + right controls */}
        <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-4 sm:gap-6">
            <div className="shrink-0 text-[#0033B8]">
              <Odometer
                id="products-total"
                value={26}
                srLabel="26 products"
                className="text-[88px] leading-[0.82] font-bold tracking-[-0.06em] sm:text-[120px] lg:text-[144px]"
              />
            </div>

            <div className="pt-1">
              <h2
                id="products-lineup-heading"
                data-reveal="heading"
                className="text-[28px] leading-[1.08] font-bold tracking-[-0.025em] text-[#142438] sm:text-[36px] lg:text-[42px]"
              >
                <span className="block">products.</span>
                <span className="block">Everything a ground needs.</span>
              </h2>
              <p
                data-reveal="text"
                className="mt-2.5 hidden max-w-[460px] text-[16px] leading-[1.55] text-[#3A5B74] lg:block"
              >
                From goalposts and nets to floors, play sets and team kit.
                Supplied and fitted by our team.
              </p>
            </div>
          </div>

          {/* Desktop header link + prev/next arrows */}
          <div
            data-reveal="cta"
            className="hidden shrink-0 items-center gap-4 lg:flex"
          >
            <Link
              href="/products"
              className="group inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#0033B8] hover:underline"
            >
              <span>View all products</span>
              <LuArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollTrack(-1)}
                disabled={atStart}
                aria-label="Previous products"
                className="flex size-[50px] cursor-pointer items-center justify-center rounded-full border border-[#C9D5DF] bg-white text-[#142438] transition-colors hover:border-[#142438] hover:bg-[#142438] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#C9D5DF] disabled:hover:bg-white disabled:hover:text-[#142438]"
              >
                <LuArrowLeft aria-hidden className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack(1)}
                disabled={atEnd}
                aria-label="Next products"
                className="flex size-[50px] cursor-pointer items-center justify-center rounded-full border border-[#C9D5DF] bg-white text-[#142438] transition-colors hover:border-[#142438] hover:bg-[#142438] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#C9D5DF] disabled:hover:bg-white disabled:hover:text-[#142438]"
              >
                <LuArrowRight aria-hidden className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Text Tabs with count badges & sliding Blue underline */}
        <div
          role="group"
          aria-label="Filter products"
          data-reveal="cta"
          className="-mx-4 mt-6 flex items-center gap-6 overflow-x-auto border-b border-[#DDE6EB] px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:mt-8"
        >
          {TABS.map((t) => {
            const isActive = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => changeTab(t.id)}
                className={cn(
                  "relative inline-flex shrink-0 cursor-pointer items-center gap-2 pb-3.5 text-[15px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:text-[16px]",
                  isActive
                    ? "text-[#142438]"
                    : "text-[#5E6E82] hover:text-[#142438]",
                )}
              >
                <span>{t.name}</span>
                <span
                  className={cn(
                    "inline-flex min-w-[24px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold transition-colors",
                    isActive
                      ? "bg-[#0033B8] text-white"
                      : "bg-[#E4EBF2] text-[#5E6E82]",
                  )}
                >
                  {t.count}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[3px] origin-left rounded-t-full bg-[#0033B8] transition-transform duration-300 ease-out",
                    isActive ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Screen-reader live announcement */}
      <p className="sr-only" aria-live="polite">
        Showing {list.length} products in {activeTabLabel}
      </p>

      {/* Native Horizontal Track (bleeds off right edge, no pin) */}
      <div
        ref={trackRef}
        aria-label="Products"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-5 [scrollbar-width:none] sm:px-6 lg:cursor-grab lg:px-[max(3.5rem,calc((100vw-1328px)/2+3.5rem))] lg:active:cursor-grabbing"
      >
        {list.map((product) => (
          <ProductCard
            key={product.slug}
            product={product}
            onClickCapture={onCardClickCapture}
          />
        ))}

        {/* Bulk / Custom end card */}
        <Link
          href="/contact?type=bulk"
          data-card
          data-flip-id="bulk-card"
          onClickCapture={onCardClickCapture}
          style={{ scrollMarginInline: 56 }}
          className="group flex w-[250px] shrink-0 snap-start flex-col justify-between rounded-[22px] bg-[#142438] p-6 text-white transition-transform duration-300 ease-out focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D] lg:w-[300px] lg:p-7 lg:hover:-translate-y-1.5"
        >
          <div>
            <span className="grid size-13 place-items-center rounded-[14px] bg-[#FFCC0D] text-[#142438]">
              <LuPackage aria-hidden className="size-6" />
            </span>
            <h3 className="mt-6 text-[24px] leading-snug font-semibold text-white">
              Need it in bulk or custom-made?
            </h3>
            <p className="mt-3 text-[15px] leading-[1.55] text-[#B8C7D6]">
              Schools, academies and builders get project pricing and site
              delivery.
            </p>
          </div>

          <span className="mt-8 inline-flex items-center gap-2 text-[15px] font-semibold text-[#FFCC0D]">
            <span>Talk to us</span>
            <LuArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-1"
            />
          </span>
        </Link>
      </div>

      {/* Desktop progress bar & counter */}
      <div className="mx-auto hidden max-w-[1328px] items-center justify-between gap-6 px-14 pt-4 lg:flex">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#DDE6EB]">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-[#0033B8] transition-transform duration-150 will-change-transform"
            style={{ transform: `scaleX(${Math.min(1, 4 / Math.max(list.length, 4))})` }}
          />
        </div>

        <div className="flex shrink-0 items-center gap-5 text-[13px] font-medium text-[#3A5B74]">
          <span className="tabular-nums text-[#142438]">
            {String(visibleCount).padStart(2, "0")} /{" "}
            {String(list.length).padStart(2, "0")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span>Scroll sideways</span>
            <LuArrowRight aria-hidden className="goplay-nudge-x size-3.5" />
          </span>
        </div>
      </div>

      {/* Mobile full-width outline button */}
      <div className="px-4 pt-2 lg:hidden">
        <Link
          href="/products"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-[14px] border border-[#C9D5DF] bg-white text-[15px] font-semibold text-[#142438] transition-colors hover:border-[#0033B8] hover:text-[#0033B8]"
        >
          <span>View all 26 products</span>
          <LuArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  );
}

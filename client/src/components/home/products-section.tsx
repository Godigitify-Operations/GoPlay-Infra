"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { LuArrowUpRight } from "react-icons/lu";

import { BrandSticker, SplitReveal } from "@/components/motion";
import { routes } from "@/config/routes";
import { homeData } from "@/content/home";
import type { CatalogueGroup } from "@/features/catalogue/types";
import { Flip, gsap, MOTION } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type ProductsSectionProps = {
  groups: CatalogueGroup[];
};

export function ProductsSection({ groups }: ProductsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackWrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState("all");

  const allItems = useMemo(
    () =>
      groups.flatMap((group) =>
        group.entries.map((entry) => ({
          ...entry,
          groupSlug: group.slug,
          groupName: group.name,
        })),
      ),
    [groups],
  );

  const visibleItems = useMemo(
    () =>
      activeCategory === "all"
        ? allItems
        : allItems.filter((item) => item.groupSlug === activeCategory),
    [activeCategory, allItems],
  );

  function handleFilter(categoryId: string) {
    if (categoryId === activeCategory) return;
    const track = trackRef.current;
    if (!track || window.matchMedia(MOTION.reducedQuery).matches) {
      setActiveCategory(categoryId);
      return;
    }

    const cards = track.querySelectorAll<HTMLElement>("[data-product-card]");
    const state = Flip.getState(cards);
    setActiveCategory(categoryId);

    requestAnimationFrame(() => {
      Flip.from(state, {
        duration: 0.45,
        ease: MOTION.ease.enter,
        scale: true,
        stagger: 0.02,
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { opacity: 0, scale: 0.94 },
            { opacity: 1, scale: 1, duration: 0.35, ease: MOTION.ease.enter },
          ),
        onLeave: (elements) =>
          gsap.to(elements, {
            opacity: 0,
            scale: 0.94,
            duration: 0.25,
            ease: "power2.in",
          }),
      });
    });
  }

  useGSAP(
    () => {
      const section = sectionRef.current;
      const trackWrap = trackWrapRef.current;
      const track = trackRef.current;
      const progress = progressRef.current;
      if (!section || !trackWrap || !track || !progress) return;

      const mm = gsap.matchMedia();

      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const getDistance = () =>
            Math.max(0, track.scrollWidth - trackWrap.clientWidth);

          const tween = gsap.to(track, {
            x: () => -getDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: () => `+=${Math.max(600, getDistance())}`,
              scrub: 1,
              pin: true,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                gsap.set(progress, { scaleX: self.progress });
              },
            },
          });

          return () => {
            tween.scrollTrigger?.kill();
            tween.kill();
            gsap.set(track, { x: 0 });
            gsap.set(progress, { scaleX: 0 });
          };
        },
      );
    },
    { scope: sectionRef, dependencies: [activeCategory] },
  );

  const { products } = homeData;

  return (
    <section
      ref={sectionRef}
      id="products"
      className="relative overflow-hidden border-t border-goplay-line bg-goplay-paper py-20 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-16"
    >
      <BrandSticker
        variant="star"
        color="#FFCC0D"
        parallax={24}
        className="absolute top-12 right-8 hidden lg:flex"
      />

      <div className="mx-auto w-full max-w-[1280px] px-5 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold tracking-[0.12em] text-goplay-blue uppercase">
              {products.eyebrow}
            </p>
            <SplitReveal
              as="h2"
              className="mt-2 text-[32px] leading-[1.1] font-bold tracking-[-0.025em] text-goplay-ink lg:text-[44px]"
            >
              {products.title}
            </SplitReveal>
            <p className="mt-3 text-[16px] leading-[1.55] text-goplay-slate lg:text-[18px]">
              {products.subtitle}
            </p>
          </div>

          <Link
            href={routes.public.products}
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-goplay-line bg-white px-5 text-[14px] font-semibold text-goplay-ink transition-colors hover:border-goplay-blue hover:text-goplay-blue lg:self-auto"
          >
            <span>Explore all {allItems.length}</span>
            <LuArrowUpRight aria-hidden className="size-4" />
          </Link>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="mt-7 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]"
        >
          {products.tabs.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleFilter(tab.id)}
                className={cn(
                  "shrink-0 cursor-pointer rounded-full px-4 py-2 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-goplay-blue",
                  isActive
                    ? "bg-goplay-blue text-white"
                    : "border border-goplay-line bg-white text-goplay-ink hover:border-goplay-blue/40",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal Track (desktop pinned scrub, mobile scroll-snap) */}
      <div
        ref={trackWrapRef}
        className="mt-8 w-full overflow-x-auto px-5 pb-4 [scrollbar-width:none] lg:overflow-hidden lg:px-8 lg:pb-0"
      >
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-5 lg:w-max lg:snap-none lg:gap-6 lg:pr-16"
        >
          {visibleItems.map((item) => {
            const spec = products.specBySlug[item.slug];
            return (
              <Link
                key={item.slug}
                href={routes.public.product(item.slug)}
                data-product-card={item.slug}
                data-cursor="View"
                className="group relative flex w-[275px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-goplay-line bg-white transition-shadow hover:shadow-lg sm:w-[305px] lg:w-[320px]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-goplay-paper">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 275px, 320px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[12px] font-semibold text-goplay-ink shadow-xs">
                    {spec?.badge ?? item.groupName}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                  <div>
                    <h3 className="text-[20px] font-semibold tracking-[-0.015em] text-goplay-ink">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-[14px] leading-[1.5] text-goplay-slate">
                      {item.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[13px] font-semibold text-goplay-ink">
                      {spec?.rate ?? item.groupName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-goplay-blue">
                      <span>View</span>
                      <LuArrowUpRight
                        aria-hidden
                        className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Desktop Scroll Progress Bar */}
      <div className="mx-auto mt-8 hidden w-full max-w-[1280px] px-8 lg:block">
        <div className="h-1 w-full overflow-hidden rounded-full bg-goplay-line">
          <div
            ref={progressRef}
            className="h-full w-full origin-left scale-x-0 rounded-full bg-goplay-blue"
          />
        </div>
      </div>
    </section>
  );
}

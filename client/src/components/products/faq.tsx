"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Accordion } from "@base-ui/react/accordion";
import { LuArrowRight, LuMessageCircle, LuPlus } from "react-icons/lu";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import { routes } from "@/config/routes";
import {
  faqCategories,
  getVisibleProductFaqs,
  productFaqCopy,
  type FaqCategoryKey,
} from "@/content/faq-products";
import { gsap } from "@/lib/gsap";
import { add, type RevealBuild } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

const faqReveal: RevealBuild = (tl, q) => {
  add(
    tl,
    q('[data-reveal="eyebrow"]'),
    { opacity: 0, y: 14 },
    { opacity: 1, y: 0, duration: 0.55 },
    0,
  );
  add(
    tl,
    q('[data-reveal="faq-heading"]'),
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.7 },
    0.08,
  );
  add(
    tl,
    q('[data-reveal="text"]'),
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: 0.6 },
    0.16,
  );
  add(
    tl,
    q('[data-reveal="faq-underline"] path'),
    { drawSVG: "0%" },
    { drawSVG: "100%", duration: 1.1, ease: "power2.inOut" },
    0.7,
  );
  add(
    tl,
    q('[data-reveal="faq-cat"]'),
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, duration: 0.5, stagger: 0.04 },
    0.26,
  );
  add(
    tl,
    q('[data-reveal="faq-item"]'),
    { opacity: 0, y: 18 },
    { opacity: 1, y: 0, duration: 0.55, stagger: 0.05 },
    0.34,
  );
  add(
    tl,
    q('[data-reveal="faq-ask"]'),
    { opacity: 0, y: 14 },
    { opacity: 1, y: 0, duration: 0.55 },
    0.52,
  );
};

function AskUsBox({ className }: { className?: string }) {
  return (
    <div
      data-reveal="faq-ask"
      className={cn(
        "items-center gap-3 rounded-[15px] bg-[#F3F5F2] p-3.5",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#0033B8] shadow-[0_1px_2px_rgba(20,36,56,0.06)]"
      >
        <LuMessageCircle className="size-[17px]" strokeWidth={2} />
      </div>
      <p className="text-[13.5px] leading-snug text-[#4A5B73]">
        {productFaqCopy.askPrompt}{" "}
        <Link
          href={routes.public.contact}
          className="inline-flex items-center gap-1 font-bold text-[#0033B8] underline-offset-4 transition-colors hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
        >
          <span>{productFaqCopy.askLinkLabel}</span>
          <LuArrowRight aria-hidden className="size-3.5" />
        </Link>
      </p>
    </div>
  );
}

export function ProductsFaq() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const switchTimerRef = useRef<number | null>(null);

  const allFaqs = useMemo(() => getVisibleProductFaqs(), []);

  // Only show categories that have at least one visible question (plus "All").
  const categories = useMemo(
    () =>
      faqCategories.filter(
        (cat) =>
          cat.key === "all" || allFaqs.some((f) => f.category === cat.key),
      ),
    [allFaqs],
  );

  const [activeCategory, setActiveCategory] = useState<FaqCategoryKey>("all");
  const [renderedCategory, setRenderedCategory] =
    useState<FaqCategoryKey>("all");
  const [isSwitching, setIsSwitching] = useState(false);

  const visibleFaqs = useMemo(
    () =>
      renderedCategory === "all"
        ? allFaqs
        : allFaqs.filter((item) => item.category === renderedCategory),
    [allFaqs, renderedCategory],
  );

  const [openId, setOpenId] = useState<string | null>(allFaqs[0]?.id ?? null);

  useReveal(sectionRef, { build: faqReveal });

  useEffect(() => {
    return () => {
      if (switchTimerRef.current !== null) {
        window.clearTimeout(switchTimerRef.current);
      }
    };
  }, []);

  function handleCategoryChange(next: FaqCategoryKey) {
    if (next === activeCategory) return;
    setActiveCategory(next);

    if (switchTimerRef.current !== null) {
      window.clearTimeout(switchTimerRef.current);
    }

    const nextItems =
      next === "all" ? allFaqs : allFaqs.filter((item) => item.category === next);

    if (getMotionMode() === "reduced") {
      setRenderedCategory(next);
      setOpenId(nextItems[0]?.id ?? null);
      return;
    }

    setIsSwitching(true);
    switchTimerRef.current = window.setTimeout(() => {
      setRenderedCategory(next);
      setOpenId(nextItems[0]?.id ?? null);
      setIsSwitching(false);

      requestAnimationFrame(() => {
        const container = listRef.current;
        if (!container) return;
        const rows = container.querySelectorAll<HTMLElement>("[data-faq-row]");
        gsap.fromTo(
          rows,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            stagger: 0.04,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
        );
      });
    }, 150);
  }

  const activeCategoryLabel =
    categories.find((c) => c.key === activeCategory)?.label ?? "All";

  const liveAnnouncement =
    activeCategory === "all"
      ? "Showing all questions"
      : `Showing questions about ${activeCategoryLabel}`;

  return (
    <section
      ref={sectionRef}
      id="faq"
      data-reveal-section
      aria-labelledby="products-faq-heading"
      className="bg-white py-11 md:py-14 lg:py-16"
    >
      <div className="mx-auto grid max-w-[1328px] grid-cols-1 gap-7 px-5 md:px-10 lg:grid-cols-[360px_1fr] lg:gap-12 lg:px-14">
        {/* Left column (sticky on desktop, stops cleanly at section end) */}
        <div className="lg:sticky lg:top-10 lg:self-start">
          <p
            data-reveal="eyebrow"
            className="text-[11.5px] font-bold tracking-[0.14em] text-[#1B9800] uppercase md:text-[12px]"
          >
            {productFaqCopy.eyebrow}
          </p>

          <h2
            id="products-faq-heading"
            data-reveal="faq-heading"
            className="mt-2.5 text-[28px] leading-[1.06] font-extrabold tracking-[-0.035em] text-[#142438] md:text-[34px] lg:text-[40px]"
          >
            {productFaqCopy.titleBefore}
            <span className="relative inline-block whitespace-nowrap">
              {productFaqCopy.titleHighlight}
              <svg
                data-reveal="faq-underline"
                aria-hidden="true"
                viewBox="0 0 210 16"
                fill="none"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-1 left-0 h-[10px] w-full overflow-visible"
              >
                <path
                  d="M2 10.5C38 5.2 92 4.5 142 8.2C168 10.1 190 9.8 208 6.8"
                  stroke="#1B9800"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>

          <p
            data-reveal="text"
            className="mt-3.5 max-w-[34ch] text-[14.5px] leading-[1.52] text-[#4A5B73] md:text-[15.5px]"
          >
            {productFaqCopy.line}
          </p>

          {/* Desktop vertical category list */}
          <div
            role="tablist"
            aria-label="FAQ categories"
            className="mt-6 hidden flex-col gap-1 lg:flex"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="products-faq-panel"
                  data-reveal="faq-cat"
                  onClick={() => handleCategoryChange(cat.key)}
                  className={cn(
                    "flex h-[40px] w-full cursor-pointer items-center justify-between rounded-[11px] px-3.5 text-left text-[14px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                    isActive
                      ? "bg-[#142438] text-white"
                      : "bg-transparent text-[#4A5B73] hover:bg-[#F3F5F2] hover:text-[#142438]",
                  )}
                >
                  <span>{cat.label}</span>
                  {isActive && (
                    <LuArrowRight aria-hidden className="size-3.5 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Mobile / tablet horizontal category pills */}
          <div
            role="tablist"
            aria-label="FAQ categories"
            className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="products-faq-panel"
                  data-reveal="faq-cat"
                  onClick={() => handleCategoryChange(cat.key)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                    isActive
                      ? "bg-[#142438] text-white"
                      : "border border-[#DDE6EB] bg-white text-[#4A5B73] hover:border-[#142438]/30 hover:text-[#142438]",
                  )}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Ask us box (desktop left column) */}
          <AskUsBox className="mt-5 hidden lg:flex" />
        </div>

        {/* Right column: live-announced numbered accordion */}
        <div
          id="products-faq-panel"
          ref={listRef}
          aria-live="polite"
          className={cn(
            "transition-opacity duration-150",
            isSwitching ? "opacity-0" : "opacity-100",
          )}
        >
          <span className="sr-only">{liveAnnouncement}</span>

          <Accordion.Root
            value={openId ? [openId] : []}
            onValueChange={(nextValue) => {
              const next = nextValue[0];
              setOpenId(typeof next === "string" ? next : null);
            }}
            multiple={false}
            className="flex flex-col gap-2"
          >
            {visibleFaqs.map((item, index) => {
              const num = String(index + 1).padStart(2, "0");
              return (
                <div key={item.id} data-reveal="faq-item">
                  <Accordion.Item
                    value={item.id}
                    data-faq-row
                    className="faq-item relative overflow-hidden rounded-[15px] border border-transparent bg-[#F7F8F5] transition-[background-color,border-color,box-shadow] duration-300 data-[open]:border-[#E4E9EF] data-[open]:bg-white data-[open]:shadow-[0_12px_28px_-18px_rgba(20,36,56,0.18)]"
                  >
                    {/* Growing 3px blue bar on open */}
                    <span
                      aria-hidden="true"
                      className="faq-bar pointer-events-none absolute top-3.5 bottom-3.5 left-0 w-[3px] origin-top rounded-r-full bg-[#0033B8]"
                    />

                    <Accordion.Header className="m-0">
                      <Accordion.Trigger className="faq-trigger flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left outline-none focus-visible:rounded-[15px] focus-visible:ring-2 focus-visible:ring-[#0033B8] focus-visible:ring-inset md:gap-4 md:px-5 md:py-4">
                        <span
                          aria-hidden="true"
                          className="w-5 shrink-0 text-[12px] font-semibold text-[#7B8794] tabular-nums"
                        >
                          {num}
                        </span>
                        <span className="flex-1 text-[14.5px] leading-[1.35] font-bold text-[#142438] md:text-[16px]">
                          {item.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className="faq-plus flex size-[30px] shrink-0 items-center justify-center rounded-full border border-[#DCE3EA] bg-white text-[#142438]"
                        >
                          <LuPlus className="size-3.5" strokeWidth={2.2} />
                        </span>
                      </Accordion.Trigger>
                    </Accordion.Header>

                    <Accordion.Panel className="faq-panel overflow-hidden">
                      <div className="faq-answer pr-4 pb-4 pl-[48px] text-[13.5px] leading-[1.55] text-[#4A5B73] md:pr-12 md:pb-[18px] md:pl-[56px] md:text-[14.5px]">
                        {item.answer}
                      </div>
                    </Accordion.Panel>
                  </Accordion.Item>
                </div>
              );
            })}
          </Accordion.Root>

          {/* Ask us box (mobile / tablet after accordion) */}
          <AskUsBox className="mt-5 flex lg:hidden" />
        </div>
      </div>
    </section>
  );
}

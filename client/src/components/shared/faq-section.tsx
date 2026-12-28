"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Accordion } from "@base-ui/react/accordion";
import { LuArrowRight, LuMessageCircle, LuPlus } from "react-icons/lu";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import { routes } from "@/config/routes";
import type { FaqItem, FaqSectionData } from "@/content/faq-home";
import { gsap } from "@/lib/gsap";
import { add, type RevealBuild } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

type FaqSectionProps = {
  data: FaqSectionData;
  id?: string;
  askHref?: string;
  className?: string;
  dataSection?: string;
  dataName?: string;
  dataTheme?: "light" | "dark";
  dataMinute?: string | number;
};

type ResolvedFaqItem = FaqItem & { resolvedId: string };

const buildFaqReveal: RevealBuild = (tl, q, { mobile }) => {
  const light = getMotionMode() === "light";
  const lift = (px: number) => (light ? 0 : px);

  add(
    tl,
    q('[data-reveal="eyebrow"]'),
    { opacity: 0, y: lift(24) },
    { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
    0,
  );
  add(
    tl,
    q('[data-reveal="faq-heading"]'),
    { opacity: 0, y: lift(24) },
    { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
    0.08,
  );
  add(
    tl,
    q('[data-reveal="faq-intro"]'),
    { opacity: 0, y: lift(20) },
    { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
    0.16,
  );

  if (mobile) {
    add(
      tl,
      q('[data-reveal="faq-cat-mobile"]'),
      { opacity: 0, y: lift(16) },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.04, ease: "power3.out" },
      0.24,
    );
  } else {
    add(
      tl,
      q('[data-reveal="faq-cat-desktop"]'),
      { opacity: 0, y: lift(20) },
      { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
      0.24,
    );
  }

  add(
    tl,
    q('[data-reveal="faq-ask"]'),
    { opacity: 0, y: lift(16) },
    { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
    0.32,
  );

  q('[data-reveal="faq-item"]').forEach((item, index) => {
    tl.fromTo(
      item,
      { opacity: 0, y: lift(24) },
      { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
      0.2 + index * 0.05,
    );
  });

  // Settle initial open item's blue bar and answer after its rise.
  const initialBar = q('[data-faq-initial="true"] .faq-bar');
  const initialAnswer = q('[data-faq-initial="true"] .faq-answer');
  if (initialBar.length) {
    tl.fromTo(
      initialBar,
      { scaleY: 0 },
      {
        scaleY: 1,
        duration: 0.4,
        ease: "power3.out",
        clearProps: "transform",
      },
      0.65,
    );
  }
  if (initialAnswer.length) {
    tl.fromTo(
      initialAnswer,
      { opacity: 0, y: lift(6) },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: "power3.out",
        clearProps: "transform,opacity",
      },
      0.65,
    );
  }

  add(
    tl,
    q('[data-reveal="faq-underline"] path'),
    { drawSVG: "0%" },
    { drawSVG: "100%", duration: 1.1, ease: "power2.inOut" },
    0.7,
  );
};

function AskUsBox({
  prompt,
  linkLabel,
  href,
  className,
}: {
  prompt: string;
  linkLabel: string;
  href: string;
  className?: string;
}) {
  return (
    <div
      data-reveal="faq-ask"
      className={cn(
        "items-center gap-3.5 rounded-[18px] bg-[#F3F5F2] px-5 py-[18px]",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-white text-[#0033B8] shadow-[0_1px_2px_rgba(20,36,56,0.06)]"
      >
        <LuMessageCircle className="size-5" strokeWidth={2} />
      </div>
      <p className="text-[14.5px] leading-snug text-[#3E4F64]">
        {prompt}{" "}
        <Link
          href={href}
          className="inline-flex items-center gap-1 font-bold text-[#0033B8] underline-offset-4 transition-colors hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
        >
          <span>{linkLabel}</span>
          <LuArrowRight aria-hidden className="size-4" />
        </Link>
      </p>
    </div>
  );
}

export function FaqSection({
  data,
  id = "faq",
  askHref = routes.public.contact,
  className,
  dataSection,
  dataName,
  dataTheme,
  dataMinute,
}: FaqSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const switchTimerRef = useRef<number | null>(null);
  const headingId = useId();
  const panelId = useId();

  // Strictly exclude unconfirmed items from live rendering (matches JSON-LD).
  const confirmedItems = useMemo<ResolvedFaqItem[]>(
    () =>
      data.items
        .filter((item) => item.confirmed)
        .map((item, idx) => ({
          ...item,
          resolvedId: item.id ?? `faq-item-${idx + 1}`,
        })),
    [data.items],
  );

  const allLabel = data.categories[0] ?? "All";

  const categories = useMemo(
    () =>
      data.categories.filter(
        (cat) =>
          cat === allLabel ||
          confirmedItems.some((item) => item.category === cat),
      ),
    [allLabel, confirmedItems, data.categories],
  );

  const [activeCategory, setActiveCategory] = useState<string>(allLabel);
  const [renderedCategory, setRenderedCategory] = useState<string>(allLabel);
  const [isSwitching, setIsSwitching] = useState(false);

  const visibleItems = useMemo(
    () =>
      renderedCategory === allLabel
        ? confirmedItems
        : confirmedItems.filter((item) => item.category === renderedCategory),
    [allLabel, confirmedItems, renderedCategory],
  );

  const [openId, setOpenId] = useState<string | null>(
    confirmedItems[0]?.resolvedId ?? null,
  );

  useReveal(sectionRef, { build: buildFaqReveal });

  useEffect(() => {
    return () => {
      if (switchTimerRef.current !== null) {
        window.clearTimeout(switchTimerRef.current);
      }
    };
  }, []);

  function handleCategoryChange(next: string) {
    if (next === activeCategory) return;
    setActiveCategory(next);

    if (switchTimerRef.current !== null) {
      window.clearTimeout(switchTimerRef.current);
    }

    const nextItems =
      next === allLabel
        ? confirmedItems
        : confirmedItems.filter((item) => item.category === next);

    const mode = getMotionMode();
    if (mode === "reduced") {
      setRenderedCategory(next);
      setOpenId(nextItems[0]?.resolvedId ?? null);
      return;
    }

    const light = mode === "light";
    setIsSwitching(true);
    switchTimerRef.current = window.setTimeout(() => {
      setRenderedCategory(next);
      setOpenId(nextItems[0]?.resolvedId ?? null);
      setIsSwitching(false);

      requestAnimationFrame(() => {
        const container = listRef.current;
        if (!container) return;
        const rows = container.querySelectorAll<HTMLElement>("[data-faq-row]");
        gsap.fromTo(
          rows,
          { opacity: 0, y: light ? 0 : 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.3,
            stagger: 0.035,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
        );
      });
    }, 150);
  }

  const liveAnnouncement =
    activeCategory === allLabel
      ? "Showing all questions"
      : `Showing questions about ${activeCategory}`;

  const askPrompt = data.askPrompt ?? "Didn't find your question?";
  const askLinkLabel = data.askLinkLabel ?? "Ask us";

  return (
    <section
      ref={sectionRef}
      id={id}
      data-section={dataSection}
      data-name={dataName}
      data-theme={dataTheme}
      data-minute={dataMinute !== undefined ? String(dataMinute) : undefined}
      data-reveal-section
      aria-labelledby={headingId}
      className={cn(
        "bg-white py-[52px] pb-14 md:py-20 lg:py-[100px]",
        className,
      )}
    >
      <div className="mx-auto grid max-w-[1328px] grid-cols-1 items-start gap-8 px-4 md:px-10 lg:grid-cols-[400px_1fr] lg:gap-16 lg:px-14 xl:grid-cols-[420px_1fr] xl:gap-[72px]">
        {/* Left column (sticky on desktop, stops cleanly at section end) */}
        <div className="lg:sticky lg:top-10 lg:self-start">
          {data.eyebrow && (
            <p
              data-reveal="eyebrow"
              className="mb-3 text-[12px] font-extrabold tracking-[0.16em] text-[#1B9800] uppercase"
            >
              {data.eyebrow}
            </p>
          )}

          <h2
            id={headingId}
            data-reveal="faq-heading"
            className="text-[36px] leading-[1.05] font-extrabold tracking-[-0.045em] text-[#142438] md:text-[44px] lg:text-[54px]"
          >
            <span>{data.heading[0]}</span>{" "}
            <br className="hidden lg:block" />
            <span className="relative inline-block whitespace-nowrap">
              {data.heading[1]}
              <svg
                data-reveal="faq-underline"
                aria-hidden="true"
                viewBox="0 0 210 16"
                fill="none"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-1.5 left-0 h-[11px] w-full overflow-visible"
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
            data-reveal="faq-intro"
            className="mt-[18px] max-w-[400px] text-[15.5px] leading-[1.6] text-[#3E4F64] md:text-[17px]"
          >
            {data.intro}
          </p>

          {/* Desktop vertical category list */}
          <div
            role="group"
            aria-label="FAQ categories"
            data-reveal="faq-cat-desktop"
            className="mt-[34px] hidden flex-col gap-1 lg:flex"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  aria-controls={panelId}
                  onClick={() => handleCategoryChange(cat)}
                  className={cn(
                    "flex h-[46px] w-full cursor-pointer items-center justify-between rounded-[12px] px-4 text-left text-[15px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                    isActive
                      ? "bg-[#142438] text-white"
                      : "bg-transparent text-[#3E4F64] hover:bg-[#F3F5F2] hover:text-[#142438]",
                  )}
                >
                  <span>{cat}</span>
                  {isActive && (
                    <LuArrowRight aria-hidden className="size-4 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Mobile / tablet horizontal scrolling category pills */}
          <div
            role="group"
            aria-label="FAQ categories"
            className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isActive}
                  aria-controls={panelId}
                  data-reveal="faq-cat-mobile"
                  onClick={() => handleCategoryChange(cat)}
                  className={cn(
                    "h-10 shrink-0 cursor-pointer rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                    isActive
                      ? "bg-[#142438] text-white"
                      : "border border-[#E3E7E1] bg-white text-[#3E4F64] hover:border-[#142438]/30 hover:text-[#142438]",
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <AskUsBox
            prompt={askPrompt}
            linkLabel={askLinkLabel}
            href={askHref}
            className="mt-7 hidden lg:flex"
          />
        </div>

        {/* Right column: live-announced numbered accordion */}
        <div
          id={panelId}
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
            className="flex flex-col gap-[10px]"
          >
            {visibleItems.map((item, index) => {
              const num = String(index + 1).padStart(2, "0");
              const isInitialOpen =
                index === 0 && renderedCategory === allLabel;
              return (
                <div key={item.resolvedId} data-reveal="faq-item">
                  <Accordion.Item
                    value={item.resolvedId}
                    data-faq-row
                    data-faq-initial={isInitialOpen ? "true" : undefined}
                    className="faq-item relative overflow-hidden rounded-[18px] border border-transparent bg-[#F7F8F5] transition-[background-color,border-color,box-shadow] duration-200 hover:bg-[#F2F4F0] data-[open]:border-[#E3E7E1] data-[open]:bg-white data-[open]:shadow-[0_20px_40px_-30px_rgba(20,36,56,0.45)]"
                  >
                    <span
                      aria-hidden="true"
                      className="faq-bar pointer-events-none absolute top-4 bottom-4 left-0 w-[3px] origin-top rounded-r-full bg-[#0033B8]"
                    />

                    <Accordion.Header className="m-0">
                      <Accordion.Trigger className="faq-trigger group/trigger flex w-full cursor-pointer items-center gap-2 px-4 py-4 text-left outline-none focus-visible:rounded-[18px] focus-visible:ring-2 focus-visible:ring-[#0033B8] focus-visible:ring-inset md:gap-4 md:px-6 md:py-5">
                        <span
                          aria-hidden="true"
                          className="w-8 shrink-0 text-[12.5px] font-extrabold text-[#8A96A5] tabular-nums md:w-10"
                        >
                          {num}
                        </span>
                        <span className="flex-1 text-[15.5px] leading-[1.35] font-bold text-[#142438] md:text-[18px]">
                          {item.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className="faq-plus flex size-[34px] shrink-0 items-center justify-center rounded-full border border-[#DCE3EA] bg-white text-[#142438] transition-colors duration-150 group-hover/trigger:border-[#142438]"
                        >
                          <LuPlus className="size-4" strokeWidth={2.2} />
                        </span>
                      </Accordion.Trigger>
                    </Accordion.Header>

                    <Accordion.Panel className="faq-panel overflow-hidden">
                      <div className="faq-answer pr-4 pb-4 pl-[56px] text-[14.5px] leading-[1.6] text-[#3E4F64] md:pr-14 md:pb-[22px] md:pl-[80px] md:text-[16px]">
                        {item.answer}
                      </div>
                    </Accordion.Panel>
                  </Accordion.Item>
                </div>
              );
            })}
          </Accordion.Root>

          <AskUsBox
            prompt={askPrompt}
            linkLabel={askLinkLabel}
            href={askHref}
            className="mt-6 flex lg:hidden"
          />
        </div>
      </div>
    </section>
  );
}

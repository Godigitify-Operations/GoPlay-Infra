"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import {
  LuArrowRight,
  LuAward,
  LuChevronLeft,
  LuChevronRight,
  LuHeartPulse,
  LuShieldCheck,
  LuShoppingBag,
} from "react-icons/lu";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import { acrossIndia } from "@/content/company";
import {
  getVisibleTrustColumns,
  trustCopy,
  type TrustCard,
  type TrustCardVariant,
  type TrustIconName,
} from "@/content/trust";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const ROW_ID = "goplay-trust-row";

const IndiaMap = dynamic(
  () =>
    import("@/components/shared/across-india/india-map").then(
      (m) => m.IndiaMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="flex h-full w-full items-center justify-center bg-[#F4F8F2]"
      >
        <span className="size-12 animate-pulse rounded-full bg-[#CFE9C6]" />
      </div>
    ),
  },
);

type VariantStyle = {
  bg: string;
  text: string;
  kicker: string;
  icon: string;
  tallFade: string;
  smallFade: string;
  isDark?: boolean;
};

// Every ink shade is chosen for ≥ 7:1 contrast on its card tint.
const VARIANT_STYLES: Record<TrustCardVariant, VariantStyle> = {
  white: {
    bg: "#FFFFFF",
    text: "#142438",
    kicker: "#4A5B73",
    icon: "#142438",
    tallFade:
      "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 34%, rgba(255,255,255,0.86) 56%, rgba(255,255,255,0.35) 100%)",
    smallFade:
      "linear-gradient(105deg, #FFFFFF 0%, #FFFFFF 36%, rgba(255,255,255,0.88) 62%, rgba(255,255,255,0.55) 100%)",
  },
  yellow: {
    bg: "#FFF0B3",
    text: "#3B2E00",
    kicker: "#5C4800",
    icon: "#3B2E00",
    tallFade:
      "linear-gradient(180deg, #FFF0B3 0%, #FFF0B3 34%, rgba(255,240,179,0.86) 56%, rgba(255,240,179,0.35) 100%)",
    smallFade:
      "linear-gradient(105deg, #FFF0B3 0%, #FFF0B3 36%, rgba(255,240,179,0.88) 62%, rgba(255,240,179,0.55) 100%)",
  },
  sky: {
    bg: "#D3EEFB",
    text: "#0F2F42",
    kicker: "#26516B",
    icon: "#0F2F42",
    tallFade:
      "linear-gradient(180deg, #D3EEFB 0%, #D3EEFB 34%, rgba(211,238,251,0.86) 56%, rgba(211,238,251,0.35) 100%)",
    smallFade:
      "linear-gradient(105deg, #D3EEFB 0%, #D3EEFB 36%, rgba(211,238,251,0.88) 62%, rgba(211,238,251,0.55) 100%)",
  },
  ink: {
    bg: "#142438",
    text: "#FFFFFF",
    kicker: "rgba(255,255,255,0.72)",
    icon: "#FFFFFF",
    tallFade:
      "linear-gradient(180deg, rgba(20,36,56,0.92) 0%, rgba(20,36,56,0.74) 100%)",
    smallFade:
      "linear-gradient(135deg, rgba(20,36,56,0.94) 0%, rgba(20,36,56,0.74) 100%)",
    isDark: true,
  },
  lilac: {
    bg: "#E8E3FB",
    text: "#251C4D",
    kicker: "#413478",
    icon: "#251C4D",
    tallFade:
      "linear-gradient(180deg, #E8E3FB 0%, #E8E3FB 34%, rgba(232,227,251,0.86) 56%, rgba(232,227,251,0.35) 100%)",
    smallFade:
      "linear-gradient(105deg, #E8E3FB 0%, #E8E3FB 36%, rgba(232,227,251,0.88) 62%, rgba(232,227,251,0.55) 100%)",
  },
  green: {
    bg: "#E3F1DE",
    text: "#173811",
    kicker: "#2B5921",
    icon: "#173811",
    tallFade:
      "linear-gradient(180deg, #E3F1DE 0%, #E3F1DE 34%, rgba(227,241,222,0.86) 56%, rgba(227,241,222,0.35) 100%)",
    smallFade:
      "linear-gradient(105deg, #E3F1DE 0%, #E3F1DE 36%, rgba(227,241,222,0.88) 62%, rgba(227,241,222,0.55) 100%)",
  },
  blue: {
    bg: "#DCE6FF",
    text: "#0B2259",
    kicker: "#1E3F8A",
    icon: "#0B2259",
    tallFade:
      "linear-gradient(180deg, #DCE6FF 0%, #DCE6FF 34%, rgba(220,230,255,0.86) 56%, rgba(220,230,255,0.35) 100%)",
    smallFade:
      "linear-gradient(105deg, #DCE6FF 0%, #DCE6FF 36%, rgba(220,230,255,0.88) 62%, rgba(220,230,255,0.55) 100%)",
  },
};

function TrustIcon({ name, className }: { name: TrustIconName; className?: string }) {
  switch (name) {
    case "shield":
      return <LuShieldCheck aria-hidden className={className} strokeWidth={1.75} />;
    case "care":
      return <LuHeartPulse aria-hidden className={className} strokeWidth={1.75} />;
    case "standard":
      return <LuAward aria-hidden className={className} strokeWidth={1.75} />;
    case "shop":
      return <LuShoppingBag aria-hidden className={className} strokeWidth={1.75} />;
  }
}

export function TrustStrip() {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const mapAnimatedRef = useRef(false);
  const routeLoopRef = useRef<gsap.core.Tween | null>(null);

  const columns = useMemo(() => getVisibleTrustColumns(), []);

  const updateScrollState = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(maxScroll > 4 && el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = rowRef.current;
    if (!el) return;
    const onResize = () => updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", onResize);
    };
  }, [updateScrollState, columns.length]);

  const handleMapLoaded = useCallback(() => {
    setMapReady(true);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  // Scroll by one column width via prev/next arrows
  const scrollByColumn = useCallback((direction: -1 | 1) => {
    const el = rowRef.current;
    if (!el) return;
    const firstCol = el.querySelector<HTMLElement>("[data-trust-col]");
    const step = firstCol ? firstCol.offsetWidth + 14 : 334;
    const behavior = getMotionMode() === "reduced" ? "auto" : "smooth";
    el.scrollBy({ left: direction * step, behavior });
  }, []);

  // Keyboard Left/Right navigation when the row itself has focus
  const handleRowKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLUListElement>) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollByColumn(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollByColumn(-1);
      }
    },
    [scrollByColumn],
  );

  // Entrance animations: paused until the user actually scrolls to this section
  useGSAP(
    () => {
      const scope = sectionRef.current;
      if (!scope) return;
      if (getMotionMode() === "reduced") return;

      const heading = scope.querySelector<HTMLElement>("[data-trust-heading]");
      const cols = Array.from(
        scope.querySelectorAll<HTMLElement>("[data-trust-col]"),
      );

      if (heading) gsap.set(heading, { y: 26, opacity: 0 });
      if (cols.length) gsap.set(cols, { x: 70, opacity: 0 });

      const tl = gsap.timeline({ paused: true });
      if (heading) {
        tl.to(heading, {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }
      if (cols.length) {
        tl.to(
          cols,
          {
            x: 0,
            opacity: 1,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          0.12,
        );
      }

      const playOnce = () => {
        tl.play();
      };

      const st = ScrollTrigger.create({
        trigger: scope,
        start: "top 72%",
        once: true,
        onEnter: playOnce,
      });

      // Only skip if genuinely scrolled completely above the viewport
      if (scope.getBoundingClientRect().bottom < 0) {
        tl.progress(1);
      } else {
        requestAnimationFrame(() => st.refresh());
      }
    },
    { scope: sectionRef },
  );

  // Map card reveal: states fade in, HQ pops, pins drop outward, routes draw then flow
  useEffect(() => {
    if (!mapReady || mapAnimatedRef.current) return;
    const scope = sectionRef.current;
    if (!scope) return;

    const mapWrap = scope.querySelector<HTMLElement>("[data-trust-map]");
    if (!mapWrap) return;

    if (getMotionMode() === "reduced") {
      mapAnimatedRef.current = true;
      return;
    }

    const ctx = gsap.context(() => {
      const runMapReveal = () => {
        if (mapAnimatedRef.current) return;
        mapAnimatedRef.current = true;

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from("[data-map-state]", { opacity: 0, duration: 0.55 }, 0)
          .from(
            "[data-map-state][data-has-project='true']",
            { fill: "#E9EFF6", duration: 0.45, stagger: 0.012 },
            0.2,
          )
          .from(
            "[data-hq-tag]",
            { scale: 0, opacity: 0, duration: 0.45, ease: "back.out(2)" },
            0.25,
          )
          .from(
            "[data-pin]",
            {
              y: -16,
              scale: 0.6,
              opacity: 0,
              transformOrigin: "50% 100%",
              duration: 0.5,
              ease: "back.out(2)",
              stagger: 0.04,
            },
            0.35,
          )
          .from(
            "[data-route]",
            { drawSVG: "0%", duration: 1.05, stagger: 0.045 },
            0.55,
          )
          .add(() => {
            routeLoopRef.current = gsap.to("[data-route]", {
              strokeDashoffset: "-=24",
              duration: 1.3,
              ease: "none",
              repeat: -1,
            });
          });
      };

      ScrollTrigger.create({
        trigger: scope,
        start: "top 72%",
        onEnter: runMapReveal,
        onToggle: (self) => {
          if (routeLoopRef.current) {
            if (self.isActive) routeLoopRef.current.play();
            else routeLoopRef.current.pause();
          }
        },
      });

      const rect = scope.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.72 && rect.bottom > 0) {
        runMapReveal();
      }
    }, mapWrap);

    return () => {
      routeLoopRef.current?.kill();
      routeLoopRef.current = null;
      ctx.revert();
    };
  }, [mapReady]);

  if (columns.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="only-with-goplay"
      aria-labelledby="trust-strip-heading"
      className="overflow-x-clip bg-[#F5F6F3] py-11 md:py-14 lg:py-16"
    >
      {/* Header row inside aligned container */}
      <div className="mx-auto flex max-w-[1328px] items-end justify-between gap-6 px-5 md:px-10 lg:px-14">
        <h2
          id="trust-strip-heading"
          data-trust-heading
          className="max-w-[760px] text-[26px] leading-[1.1] font-extrabold tracking-[-0.03em] text-[#142438] md:text-[34px] lg:text-[38px] lg:leading-[1.08]"
        >
          {trustCopy.headingMain}{" "}
          <span className="text-[#8A96A5]">{trustCopy.headingMuted}</span>
        </h2>

        {/* Prev / Next arrows (desktop only) */}
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <button
            type="button"
            aria-label={trustCopy.prevLabel}
            aria-controls={ROW_ID}
            disabled={!canPrev}
            onClick={() => scrollByColumn(-1)}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-[#E6E9E3] text-[#142438] transition-colors hover:bg-[#D8DDD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <LuChevronLeft aria-hidden className="size-4" strokeWidth={2.4} />
          </button>
          <button
            type="button"
            aria-label={trustCopy.nextLabel}
            aria-controls={ROW_ID}
            disabled={!canNext}
            onClick={() => scrollByColumn(1)}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-[#E6E9E3] text-[#142438] transition-colors hover:bg-[#D8DDD3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <LuChevronRight aria-hidden className="size-4" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {/* Sideways-scrolling row: first card aligns with container, bleeds to right viewport edge */}
      <ul
        ref={rowRef}
        id={ROW_ID}
        tabIndex={0}
        onKeyDown={handleRowKeyDown}
        aria-label={trustCopy.listAriaLabel}
        className="mt-6 flex snap-x snap-mandatory gap-[14px] overflow-x-auto pt-2 pb-6 pl-5 scroll-pl-5 outline-none [scrollbar-width:none] after:block after:w-5 after:shrink-0 after:content-[''] focus-visible:ring-2 focus-visible:ring-[#0033B8]/40 focus-visible:ring-inset md:mt-7 md:pl-[max(2.5rem,calc((100vw-1328px)/2+2.5rem))] md:scroll-pl-[max(2.5rem,calc((100vw-1328px)/2+2.5rem))] md:after:w-10 lg:pl-[max(3.5rem,calc((100vw-1328px)/2+3.5rem))] lg:scroll-pl-[max(3.5rem,calc((100vw-1328px)/2+3.5rem))] lg:after:w-14 [&::-webkit-scrollbar]:hidden"
      >
        {columns.map((col) => (
          <li
            key={col.id}
            data-trust-col
            className={cn(
              "flex shrink-0 snap-start flex-col gap-[14px]",
              col.layout === "tall"
                ? "w-[260px] md:w-[320px]"
                : "w-[248px] md:w-[290px]",
            )}
          >
            {col.cards.map((card) => (
              <TrustCardItem
                key={card.id}
                card={card}
                onMapLoaded={handleMapLoaded}
              />
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TrustCardItem({
  card,
  onMapLoaded,
}: {
  card: TrustCard;
  onMapLoaded: () => void;
}) {
  const style = VARIANT_STYLES[card.variant];
  const isTall = card.size === "tall";
  const hasLink = Boolean(card.href);

  return (
    <article
      className={cn(
        "trust-card group relative flex flex-col overflow-hidden rounded-[22px] border border-black/[0.04] p-5 will-change-transform md:p-6",
        isTall ? "h-[358px] md:h-[398px]" : "h-[172px] md:h-[192px]",
        hasLink && "cursor-pointer",
      )}
      style={{
        backgroundColor: style.bg,
        color: style.text,
      }}
    >
      {/* Decorative background photo with slow Ken Burns zoom + hover zoom */}
      {card.photo && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="trust-kb relative h-full w-full will-change-transform">
            <Image
              src={card.photo}
              alt=""
              fill
              loading="lazy"
              sizes={
                isTall
                  ? "(min-width: 768px) 420px, 320px"
                  : "(min-width: 768px) 360px, 300px"
              }
              className={cn(
                "trust-photo object-cover will-change-transform",
                style.isDark
                  ? "opacity-[0.38] mix-blend-luminosity"
                  : isTall
                    ? "object-bottom"
                    : "object-right",
              )}
            />
          </div>
        </div>
      )}

      {/* Tint fade overlay matching Home Across India treatment */}
      {card.photo && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: isTall ? style.tallFade : style.smallFade,
          }}
        />
      )}

      {/* India projects map sitting in the lower part of Card 1 */}
      {card.hasMap && (
        <>
          <div
            data-trust-map
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 -bottom-2 h-[205px] md:inset-x-2 md:h-[235px]"
          >
            <IndiaMap pins={acrossIndia.pins} compact onLoaded={onMapLoaded} />
          </div>
          {/* Soft white fade into top text zone */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[54%]"
            style={{
              background:
                "linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 64%, rgba(255,255,255,0) 100%)",
            }}
          />
        </>
      )}

      {/* White light sweep across card on desktop hover */}
      <div
        aria-hidden="true"
        className="trust-sweep pointer-events-none absolute inset-y-0 left-0 z-20 w-[42%]"
        style={{
          background: style.isDark
            ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)"
            : "linear-gradient(90deg, transparent, rgba(255,255,255,0.52), transparent)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col">
        {isTall && card.kicker && (
          <p
            className="text-[10.5px] font-bold tracking-[0.12em] uppercase md:text-[11px]"
            style={{ color: style.kicker }}
          >
            {card.kicker}
          </p>
        )}

        {!isTall && card.icon && (
          <div
            className="trust-icon mb-auto flex size-8 items-center justify-center will-change-transform"
            style={{ color: style.icon }}
          >
            <TrustIcon name={card.icon} className="size-6" />
          </div>
        )}

        <div className={cn(isTall ? "mt-2" : "mt-2.5")}>
          <h3
            className={cn(
              "font-extrabold tracking-[-0.03em]",
              isTall
                ? "text-[21px] leading-[1.12] md:text-[24px]"
                : "text-[17px] leading-[1.16] md:text-[19px]",
            )}
          >
            {card.href && !card.ctaLabel ? (
              <Link
                href={card.href}
                className="outline-none after:absolute after:inset-0 focus-visible:after:rounded-[22px] focus-visible:after:ring-2 focus-visible:after:ring-[#0033B8] focus-visible:after:ring-inset"
              >
                {card.title}
              </Link>
            ) : (
              card.title
            )}
          </h3>

          <p
            className={cn(
              "mt-1.5 leading-[1.42] opacity-85",
              isTall
                ? "max-w-[30ch] text-[13.5px] md:text-[14px]"
                : "max-w-[26ch] text-[12.5px] md:text-[13.5px]",
            )}
          >
            {card.line}
          </p>

          {card.href && card.ctaLabel && (
            <Link
              href={card.href}
              className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-bold outline-none after:absolute after:inset-0 focus-visible:after:rounded-[22px] focus-visible:after:ring-2 focus-visible:after:ring-[#0033B8] focus-visible:after:ring-inset md:text-[14px]"
              style={{ color: style.text }}
            >
              <span>{card.ctaLabel}</span>
              <LuArrowRight
                aria-hidden
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

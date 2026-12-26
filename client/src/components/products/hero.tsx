"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { LuArrowRight, LuSearch } from "react-icons/lu";

import {
  getMotionMode,
  subscribeMotionMode,
  type MotionMode,
} from "@/components/motion/motion-capabilities";
import { scrollToEl } from "@/components/motion/smooth-scroll";
import {
  allProductItems,
  popularProductChips,
  productGroupConfigs,
  productsHeroCopy,
  totalProductCount,
  typingSearchTerms,
  type ProductGroupKey,
} from "@/content/products";
import { gsap } from "@/lib/gsap";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

function subscribeMode(onStoreChange: () => void): () => void {
  return subscribeMotionMode(() => onStoreChange());
}

function getPreviewLine(products: readonly { name: string }[]): string {
  const shown = products.slice(0, 4).map((p) => p.name);
  const rest = products.length - shown.length;
  return rest > 0 ? `${shown.join(" · ")} · +${rest} more` : shown.join(" · ");
}

export function ProductsHero() {
  const router = useRouter();
  const mode = useSyncExternalStore<MotionMode>(
    subscribeMode,
    getMotionMode,
    () => "reduced",
  );
  const isReduced = mode === "reduced";
  const isLight = mode === "light";

  const sectionRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const tickerRowARef = useRef<HTMLDivElement>(null);
  const tickerRowBRef = useRef<HTMLDivElement>(null);
  const tickerTweensRef = useRef<gsap.core.Tween[]>([]);

  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [typedText, setTypedText] = useState("");
  const [hoveredGroup, setHoveredGroup] = useState<ProductGroupKey | null>(null);
  const [displayCount, setDisplayCount] = useState(totalProductCount);

  // Rolling badge counter (00 -> totalProductCount) on mount, never hardcoded.
  useEffect(() => {
    if (isReduced) return;
    const obj = { val: 0 };
    const tween = gsap.to(obj, {
      val: totalProductCount,
      duration: 1.4,
      delay: 0.45,
      ease: "power3.out",
      onUpdate: () => {
        setDisplayCount(Math.round(obj.val));
      },
    });
    return () => {
      tween.kill();
    };
  }, [isReduced]);

  // Typing placeholder effect (stops immediately when focused or user types).
  useEffect(() => {
    if (isReduced || focused || query.length > 0) return;

    let termIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timer = 0;

    const step = () => {
      const current = typingSearchTerms[termIdx] ?? "";
      if (!deleting) {
        charIdx += 1;
        setTypedText(current.slice(0, charIdx));
        if (charIdx >= current.length) {
          deleting = true;
          timer = window.setTimeout(step, 1500);
          return;
        }
        timer = window.setTimeout(step, 85);
      } else {
        charIdx -= 1;
        setTypedText(current.slice(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          termIdx = (termIdx + 1) % typingSearchTerms.length;
          timer = window.setTimeout(step, 260);
          return;
        }
        timer = window.setTimeout(step, 45);
      }
    };

    timer = window.setTimeout(step, 500);
    return () => window.clearTimeout(timer);
  }, [isReduced, focused, query]);

  // Global "/" shortcut to focus search (skips when typing in another field).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close search dropdown on outside click.
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!searchWrapRef.current?.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allProductItems
      .filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.groupName.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const scrollToGroup = (e: React.MouseEvent<HTMLAnchorElement>, key: string) => {
    const el = document.getElementById(key);
    if (el) {
      e.preventDefault();
      scrollToEl(el, -76);
    }
  };

  // Alternate-direction seamless product ticker reel (GSAP-driven, independent of CSS HMR).
  useEffect(() => {
    const rowAEl = tickerRowARef.current;
    const rowBEl = tickerRowBRef.current;
    if (isReduced || !rowAEl || !rowBEl) return;

    const mult = isLight ? 1.8 : 1;
    const tA = gsap.fromTo(
      rowAEl,
      { xPercent: 0 },
      {
        xPercent: -50,
        duration: 42 * mult,
        ease: "none",
        repeat: -1,
      },
    );
    const tB = gsap.fromTo(
      rowBEl,
      { xPercent: -50 },
      {
        xPercent: 0,
        duration: 48 * mult,
        ease: "none",
        repeat: -1,
      },
    );

    tickerTweensRef.current = [tA, tB];

    return () => {
      tA.kill();
      tB.kill();
      tickerTweensRef.current = [];
    };
  }, [isReduced, isLight]);

  const pauseTicker = () => {
    tickerTweensRef.current.forEach((t) => t.pause());
  };

  const resumeTicker = () => {
    tickerTweensRef.current.forEach((t) => t.play());
  };

  // Entrance timeline via shared useReveal system.
  useReveal(sectionRef, {
    onLoad: true,
    build: (tl, q) => {
      const title = q('[data-ph="title"]');
      const badge = q('[data-ph="badge"]');
      const side = q('[data-ph="side"]');
      const search = q('[data-ph="search"]');
      const tiles = q('[data-ph="tile"]');
      const ticker = q('[data-ph="ticker"]');

      if (title.length) {
        tl.fromTo(
          title,
          { yPercent: isLight ? 16 : 95, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
          0,
        );
      }
      if (badge.length) {
        tl.fromTo(
          badge,
          { scale: 0.4, opacity: 0, rotate: -10 },
          { scale: 1, opacity: 1, rotate: 0, duration: 0.55, ease: "back.out(2)" },
          0.35,
        );
      }
      if (side.length) {
        tl.fromTo(
          side,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0.18,
        );
      }
      if (search.length) {
        tl.fromTo(
          search,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0.28,
        );
      }
      if (tiles.length) {
        tl.fromTo(
          tiles,
          isLight
            ? { opacity: 0, y: 18 }
            : { opacity: 0, y: 44, rotate: 2 },
          {
            opacity: 1,
            y: 0,
            rotate: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
          },
          0.42,
        );
      }
      if (ticker.length) {
        tl.fromTo(
          ticker,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0.68,
        );
      }
    },
  });

  // Split 26 products evenly across two counter-drifting ticker rows.
  const mid = Math.ceil(allProductItems.length / 2);
  const rowA = allProductItems.slice(0, mid);
  const rowB = allProductItems.slice(mid);

  const badgeText = String(isReduced ? totalProductCount : displayCount).padStart(
    2,
    "0",
  );

  return (
    <section
      ref={sectionRef}
      data-section="01"
      data-name="Products"
      data-theme="light"
      className="overflow-x-clip bg-[#F5F6F3] pb-12 pt-8 lg:pb-14 lg:pt-[52px]"
    >
      <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        {/* Top grid: Breadcrumb + Giant H1 + Badge | Side line + links */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-end lg:gap-10">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-[13px] font-medium text-[#5A6B80]"
            >
              <Link href="/" className="hover:text-[#142438]">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#142438]">Products</span>
            </nav>

            <div className="mt-2 inline-flex max-w-full items-start gap-2.5 sm:gap-4">
              <div className="overflow-hidden pb-1">
                <h1
                  data-ph="title"
                  className="text-[58px] font-extrabold leading-[0.94] tracking-[-0.055em] text-[#142438] sm:text-[92px] lg:text-[128px] xl:text-[148px]"
                >
                  {productsHeroCopy.title}
                </h1>
              </div>

              <span
                data-ph="badge"
                aria-label={`${totalProductCount} products`}
                className="mt-1 inline-flex h-[40px] min-w-[52px] shrink-0 items-center justify-center rounded-full bg-[#FFCC0D] px-3 text-[20px] font-extrabold leading-none text-[#142438] shadow-[0_12px_28px_rgba(255,204,13,0.42)] tabular-nums sm:mt-2 sm:h-[58px] sm:min-w-[74px] sm:px-4 sm:text-[30px] lg:h-[68px] lg:min-w-[88px] lg:text-[36px]"
              >
                {badgeText}
              </span>
            </div>
          </div>

          <div data-ph="side" className="lg:pb-2">
            <p className="text-[15.5px] leading-[1.55] text-[#4A5B73] sm:text-[17px]">
              <span className="lg:hidden">{productsHeroCopy.mobileLine}</span>
              <span className="hidden lg:inline">
                {productsHeroCopy.sideLine}
              </span>
            </p>
            <div className="mt-3.5 hidden flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-semibold lg:flex">
              <a
                href="#finder"
                onClick={(e) => scrollToGroup(e, "finder")}
                className="inline-flex items-center gap-1.5 text-[#0033B8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8]"
              >
                <span>{productsHeroCopy.finderLink}</span>
                <LuArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/contact"
                className="text-[#142438] hover:text-[#0033B8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8]"
              >
                {productsHeroCopy.expertLink}
              </Link>
            </div>
          </div>
        </div>

        {/* Typing search box */}
        <div ref={searchWrapRef} data-ph="search" className="relative z-30 mt-7 lg:mt-8">
          <form
            onSubmit={handleSubmit}
            className="flex h-[58px] items-center gap-3 rounded-[20px] border border-[#E1E5E0] bg-white pl-4 pr-2 shadow-[0_14px_38px_rgba(11,22,38,0.06)] transition-shadow focus-within:border-[#0033B8]/40 focus-within:shadow-[0_18px_46px_rgba(0,51,184,0.1)] sm:h-[68px] sm:pl-6 lg:h-[74px]"
          >
            <LuSearch
              className="h-5 w-5 shrink-0 text-[#0033B8]"
              aria-hidden="true"
            />

            <div className="relative min-w-0 flex-1">
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                aria-label="Search products"
                placeholder={isReduced ? productsHeroCopy.staticPlaceholder : ""}
                className="relative z-10 h-full w-full bg-transparent text-[16px] font-medium text-[#142438] placeholder:text-[#7A8899] focus:outline-none sm:text-[18px] lg:text-[19px]"
              />

              {/* Decorative typing overlay (stops immediately when focused or non-empty) */}
              {!isReduced && !focused && query.length === 0 ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-[16px] sm:text-[18px] lg:text-[19px]"
                >
                  <span className="text-[#7A8899]">Search&nbsp;</span>
                  <span className="font-bold text-[#142438]">{typedText}</span>
                  <span className="prod-caret ml-[1px] inline-block h-[1.15em] w-[2px] bg-[#0033B8]" />
                </div>
              ) : null}
            </div>

            <kbd className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-[#E1E5E0] bg-[#F5F6F3] font-mono text-[12px] font-semibold text-[#6B7A8F] sm:inline-flex">
              /
            </kbd>

            <button
              type="submit"
              className="hidden h-[50px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#142438] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#0033B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] focus-visible:ring-offset-2 sm:inline-flex lg:h-[54px]"
            >
              <span>Search</span>
              <LuArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {/* Live search dropdown */}
          {focused && query.trim().length > 0 ? (
            <div className="absolute inset-x-0 top-[calc(100%+8px)] overflow-hidden rounded-[20px] border border-[#E1E5E0] bg-white p-2 shadow-[0_24px_60px_rgba(11,22,38,0.14)]">
              {searchResults.length > 0 ? (
                <ul role="listbox" aria-label="Matching products">
                  {searchResults.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={item.href}
                        onClick={() => setFocused(false)}
                        className="flex items-center justify-between gap-3 rounded-[12px] px-3.5 py-2.5 text-[14.5px] transition-colors hover:bg-[#F5F6F3]"
                      >
                        <span className="flex items-center gap-2.5 font-semibold text-[#142438]">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: item.dot }}
                          />
                          {item.name}
                        </span>
                        <span className="text-[12px] font-medium text-[#6B7A8F]">
                          {item.groupName}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-3 text-[14px] text-[#5A6B80]">
                  No products match &ldquo;{query.trim()}&rdquo;. Press Enter to
                  search the whole site.
                </p>
              )}
            </div>
          ) : null}

          {/* Popular chips */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#6B7A8F]">
              Popular
            </span>
            {popularProductChips.map((chip, idx) => (
              <Link
                key={chip.label}
                href={chip.href}
                className={cn(
                  "inline-flex h-8 items-center rounded-full border border-[#E1E5E0] bg-white px-3.5 text-[12.5px] font-semibold text-[#142438] transition-colors hover:border-[#0033B8] hover:text-[#0033B8]",
                  idx >= 3 ? "hidden sm:inline-flex" : "",
                )}
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>

        {/* 5 Group photo tiles */}
        <div
          className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 lg:mt-8 lg:grid lg:grid-cols-[1.65fr_1fr_1fr_1fr_1fr] lg:overflow-visible lg:pb-0"
          onPointerLeave={() => setHoveredGroup(null)}
        >
          {productGroupConfigs.map((group, idx) => {
            const isHovered = hoveredGroup === group.key;
            const isDimmed = hoveredGroup !== null && !isHovered;

            return (
              <a
                key={group.key}
                data-ph="tile"
                href={`#${group.key}`}
                aria-label={`${group.name}, ${group.products.length} products`}
                onClick={(e) => scrollToGroup(e, group.key)}
                onMouseEnter={() => setHoveredGroup(group.key)}
                onFocus={() => setHoveredGroup(group.key)}
                onBlur={() => setHoveredGroup(null)}
                className={cn(
                  "group/card relative flex h-[274px] w-[248px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[24px] bg-[#142438] p-4 shadow-[0_14px_34px_rgba(11,22,38,0.12)] transition-[transform,filter,opacity,box-shadow] duration-300 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0033B8] sm:p-5 lg:h-[310px] lg:w-auto lg:rounded-[26px]",
                  isHovered
                    ? "-translate-y-2 shadow-[0_24px_48px_rgba(11,22,38,0.22)]"
                    : "",
                  isDimmed ? "opacity-75 saturate-[0.3]" : "",
                )}
              >
                {/* Background photo */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={group.photo}
                  alt={group.photoAlt}
                  loading={idx < 2 ? "eager" : "lazy"}
                  className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover/card:scale-[1.08]"
                />

                {/* Gradient scrim for strong white-text contrast */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1626]/92 via-[#0B1626]/32 to-[#0B1626]/10"
                />

                {/* Count chip top-right */}
                <div className="relative z-10 flex justify-end">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#142438] shadow-xs">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: group.dot }}
                    />
                    {group.products.length} products
                  </span>
                </div>

                {/* Bottom label, name, hover preview, Explore */}
                <div className="relative z-10">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.12em] text-white/80">
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: group.dot }}
                    />
                    <span>{group.label}</span>
                  </div>
                  <h2 className="mt-1 text-[19px] font-extrabold leading-[1.15] text-white sm:text-[21px]">
                    {group.name}
                  </h2>

                  {/* Product preview revealed smoothly on hover/focus */}
                  <p className="mt-1 line-clamp-2 max-h-0 overflow-hidden text-[11.5px] leading-[1.35] text-white/85 opacity-0 transition-all duration-300 group-hover/card:max-h-12 group-hover/card:opacity-100 group-focus-visible/card:max-h-12 group-focus-visible/card:opacity-100">
                    {getPreviewLine(group.products)}
                  </p>

                  <span className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-bold text-[#FFCC0D]">
                    <span>Explore</span>
                    <LuArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover/card:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </a>
            );
          })}
        </div>

        {/* Dual-row product ticker (26 products, alternate directions) */}
        <div
          data-ph="ticker"
          onPointerEnter={pauseTicker}
          onPointerLeave={resumeTicker}
          className="mt-7 flex flex-col gap-2.5 lg:mt-8"
          style={
            !isReduced
              ? {
                  maskImage:
                    "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
                }
              : undefined
          }
        >
          {[
            { items: rowA, ref: tickerRowARef },
            { items: rowB, ref: tickerRowBRef },
          ].map((row, rowIdx) => {
            const track = isReduced ? row.items : [...row.items, ...row.items];
            return (
              <div
                key={rowIdx}
                className={cn(
                  "flex",
                  isReduced ? "flex-wrap gap-2" : "overflow-x-hidden",
                )}
              >
                <div
                  ref={row.ref}
                  className={cn(
                    "flex gap-2.5",
                    isReduced
                      ? "flex-wrap"
                      : "w-max shrink-0 pr-2.5 will-change-transform",
                  )}
                >
                  {track.map((item, idx) => {
                    const isDup = !isReduced && idx >= row.items.length;
                    const isMatch =
                      hoveredGroup !== null && item.group === hoveredGroup;
                    const isFaded =
                      hoveredGroup !== null && item.group !== hoveredGroup;

                    return (
                      <Link
                        key={`${rowIdx}-${idx}-${item.slug}`}
                        href={item.href}
                        aria-hidden={isDup ? "true" : undefined}
                        tabIndex={isDup ? -1 : 0}
                        style={
                          isMatch
                            ? { borderColor: item.dot }
                            : undefined
                        }
                        className={cn(
                          "inline-flex h-[40px] shrink-0 items-center gap-2 rounded-full border border-[#E3E7E2] bg-white px-4 text-[13.5px] font-semibold text-[#142438] shadow-[0_2px_6px_rgba(11,22,38,0.03)] transition-[opacity,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#0033B8]",
                          isFaded ? "opacity-32" : "opacity-100",
                          isMatch ? "border-2" : "",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: item.dot }}
                        />
                        <span className="whitespace-nowrap">{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { LuMenu, LuSearch, LuUser } from "react-icons/lu";

import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { quickChips, searchHints } from "@/content/navbar";
import { cn } from "@/lib/utils";

import { CartButton } from "./cart-button";

type MobileHeaderProps = {
  cartCount: number;
  scrolled: boolean;
  onOpenSearch: () => void;
  onOpenMenu: () => void;
};

/**
 * Constant-height 58px sticky bar for mobile (<1024px).
 * When `scrolled` (>120px), the compact search pill slides into the bar cleanly
 * without changing bar height (zero layout shift / jump).
 */
export function MobileHeaderBar({
  cartCount,
  scrolled,
  onOpenSearch,
  onOpenMenu,
}: MobileHeaderProps) {
  return (
    <div
      className={cn(
        "flex h-[52px] items-center justify-between gap-2 bg-white px-3 transition-shadow duration-250 ease-out lg:hidden",
        scrolled && "shadow-[0_10px_28px_-18px_rgba(20,36,56,0.35)]",
      )}
    >
      <Link href={routes.home} className="shrink-0">
        <Image
          src="/images/logo.png"
          alt={site.name}
          width={160}
          height={114}
          loading="eager"
          sizes="60px"
          className={cn(
            "w-auto object-contain transition-[height] duration-250",
            scrolled ? "h-[30px]" : "h-[34px]",
          )}
        />
      </Link>

      {scrolled ? (
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Open search"
          className="flex h-[38px] min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-full bg-[#F2F4F7] px-3 text-left text-[13.5px] text-[#64748B] transition-opacity duration-250"
        >
          <LuSearch aria-hidden className="size-4 shrink-0 text-[#4A5B73]" />
          <span className="truncate">Search</span>
        </button>
      ) : (
        <div className="flex-1" />
      )}

      <div className="flex shrink-0 items-center gap-1">
        {!scrolled && (
          <Link
            href={routes.public.account}
            aria-label="Account"
            className="inline-flex size-10 items-center justify-center rounded-full text-[#142438] hover:bg-[#F2F5F9]"
          >
            <LuUser aria-hidden className="size-[19px] stroke-[1.8]" />
          </Link>
        )}
        <CartButton count={cartCount} />
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="inline-flex size-[38px] cursor-pointer items-center justify-center rounded-[10px] bg-[#142438] text-white transition-colors hover:bg-[#0B1626]"
        >
          <LuMenu aria-hidden className="size-[18px]" />
        </button>
      </div>
    </div>
  );
}

/**
 * Non-sticky search field + quick chips placed right under the mobile bar.
 * Scrolls away naturally with the page (zero height collapse / zero jump).
 */
function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const shopQuickChips = [
  { label: "Shop home", href: routes.public.shop, isNew: false },
  { label: "T-shirts", href: routes.public.shopCategory("t-shirts"), isNew: false },
  { label: "Trophies", href: routes.public.shopCategory("trophies"), isNew: false },
  { label: "Furniture", href: routes.public.shopCategory("furniture"), isNew: false },
  { label: "Bulk orders", href: `${routes.public.shop}#bulk`, isNew: false },
] as const;

function MobileQuickChips() {
  const pathname = usePathname() || "/";
  const isShopRoute =
    pathname === "/shop" || pathname.startsWith("/shop/");
  const chips = isShopRoute ? shopQuickChips : quickChips;

  return (
    <div className="mt-2.5 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {chips.map((chip) => {
        const isActive = isShopRoute && pathname === chip.href;
        return (
          <Link
            key={chip.label}
            href={chip.href}
            className={cn(
              "inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors",
              isActive
                ? "border-[#142438] bg-[#142438] text-white"
                : "border-[#E3E9EF] bg-white text-[#142438]",
            )}
          >
            <span>{chip.label}</span>
            {chip.isNew && (
              <span className="rounded-[5px] bg-[#FFCC0D] px-1 py-0.5 text-[9px] leading-none font-extrabold text-[#142438] uppercase">
                NEW
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}

export function MobileSearchShelf({
  onOpenSearch,
}: {
  onOpenSearch: () => void;
}) {
  const [hintIdx, setHintIdx] = useState(0);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true,
  );

  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setHintIdx((prev) => (prev + 1) % searchHints.length);
    }, 2500);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  const currentHint = searchHints[hintIdx % searchHints.length];

  return (
    <div className="border-b border-[#EDF1F5] bg-white pt-1 pb-2.5 lg:hidden">
      <div className="px-3">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-[40px] w-full cursor-pointer items-center gap-2 rounded-full bg-[#F2F4F7] px-3.5 text-left text-[13.5px] text-[#64748B]"
        >
          <LuSearch aria-hidden className="size-4 shrink-0 text-[#4A5B73]" />
          <span className="truncate">
            Search{" "}
            {reducedMotion ? (
              <span>&ldquo;{searchHints[0]}&rdquo;</span>
            ) : (
              <span
                key={currentHint}
                className="nav3-hint-in inline-block font-medium text-[#4A5B73]"
              >
                &ldquo;{currentHint}&rdquo;
              </span>
            )}
          </span>
        </button>
      </div>

      <Suspense
        fallback={
          <div className="mt-2.5 h-[30px] px-3" aria-hidden="true" />
        }
      >
        <MobileQuickChips />
      </Suspense>
    </div>
  );
}

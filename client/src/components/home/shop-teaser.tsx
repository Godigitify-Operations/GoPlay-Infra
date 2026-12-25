"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  LuArrowRight,
  LuFileText,
  LuMapPin,
  LuShieldCheck,
  LuX,
} from "react-icons/lu";

import {
  ProductCard,
  type ShopCategorySlug,
  type ShopProductCardData,
} from "@/components/shop/product-card";
import { devSampleShopProducts, shopTeaserMeta } from "@/content/home";
import { Flip, gsap, MOTION } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

const SHOP_TABS: readonly { id: ShopCategorySlug; label: string }[] = [
  { id: "t-shirts", label: "T-shirts" },
  { id: "trophies", label: "Trophies" },
  { id: "toys", label: "Wooden toys" },
];

const USE_CHIPS = [
  { label: "For schools", href: "/shop?use=schools" },
  { label: "For academies", href: "/shop?use=academies" },
  { label: "For events", href: "/shop?use=events" },
] as const;

const BULK_CIRCLES = ["#0033B8", "#E6222E", "#1B9800", "#FFCC0D"] as const;

type ShopTeaserProps = {
  productsByCategory?: Partial<Record<ShopCategorySlug, readonly ShopProductCardData[]>>;
  isSignedIn?: boolean;
};

export function ShopTeaser({
  productsByCategory,
  isSignedIn = false,
}: ShopTeaserProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const signInDialogRef = useRef<HTMLDialogElement>(null);

  const [activeTab, setActiveTab] = useState<ShopCategorySlug>("t-shirts");
  const [stickerPaused, setStickerPaused] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<ShopProductCardData | null>(null);

  const isDevPreview =
    !productsByCategory && process.env.NODE_ENV !== "production";

  const source =
    productsByCategory ?? (isDevPreview ? devSampleShopProducts : {});
  const products = (source[activeTab] ?? []).slice(0, 4);

  // Pause sticker wobble when section is off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setStickerPaused(!entries[0].isIntersecting),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Control sign-in dialog
  useEffect(() => {
    const dialog = signInDialogRef.current;
    if (!dialog) return;
    if (pendingProduct) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [pendingProduct]);

  // Entrance reveal (first view only)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      add(
        tl,
        q('[data-sh="sticker"]'),
        { scale: 0, rotate: -14, opacity: 0 },
        {
          scale: 1,
          rotate: 6,
          opacity: 1,
          duration: 0.65,
          ease: "back.out(2.2)",
        },
        0.55,
      );
      add(
        tl,
        q('[data-sh="controls"]'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
        0.35,
      );
      add(
        tl,
        q("[data-shop-card], [data-bulk-card]"),
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" },
        0.4,
      );
    },
  });

  const handleTabChange = (next: ShopCategorySlug) => {
    if (next === activeTab) return;
    const reduced = window.matchMedia(MOTION.reducedQuery).matches;
    const pill = tabBarRef.current?.querySelector<HTMLElement>("[data-tab-pill]");
    const grid = gridRef.current;

    if (reduced || !pill || !grid) {
      setActiveTab(next);
      return;
    }

    const pillState = Flip.getState(pill);
    const oldCards = grid.querySelectorAll("[data-shop-card]");
    gsap.to(oldCards, {
      opacity: 0,
      scale: 0.96,
      duration: 0.16,
      ease: "power2.in",
      onComplete: () => {
        setActiveTab(next);
        window.requestAnimationFrame(() => {
          const nextPill = tabBarRef.current?.querySelector<HTMLElement>(
            "[data-flip-id='shop-tab-pill']",
          );
          if (nextPill) {
            Flip.from(pillState, {
              targets: nextPill,
              duration: 0.34,
              ease: "power3.inOut",
            });
          }
          const newCards = grid.querySelectorAll("[data-shop-card]");
          if (newCards.length) {
            gsap.fromTo(
              newCards,
              { opacity: 0, y: 16, scale: 0.98 },
              {
                opacity: 1,
                y: 0,
                scale: 1,
                duration: 0.4,
                stagger: 0.055,
                ease: "power3.out",
              },
            );
          }
        });
      },
    });
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleTabChange(SHOP_TABS[(idx + 1) % SHOP_TABS.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleTabChange(SHOP_TABS[(idx - 1 + SHOP_TABS.length) % SHOP_TABS.length].id);
    }
  };

  const handleAddToCart = (product: ShopProductCardData) => {
    if (!isSignedIn) {
      setPendingProduct(product);
      return;
    }
    // Live cart API integration hooks in here once auth/cart endpoints are wired.
  };

  // Production honesty rule: never render empty card grids if API returns no products.
  if (!isDevPreview && Object.values(source).every((arr) => !arr?.length)) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      data-section="13"
      data-name="Shop"
      data-theme="light"
      data-minute="68"
      data-reveal-section
      data-sticker-paused={stickerPaused ? "true" : "false"}
      id="shop"
      aria-labelledby="shop-teaser-heading"
      className="overflow-x-clip border-b border-[#DDE6EB] bg-white"
    >
      <div className="mx-auto max-w-[1328px] px-5 py-14 md:px-10 md:py-16 lg:px-14 lg:py-24">
        {/* Header row */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div
              data-reveal="eyebrow"
              className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.14em] text-[#4A5B73] uppercase"
            >
              <span className="inline-flex size-6 items-center justify-center rounded-[7px] bg-[#1B9800] text-[11px] font-bold text-white">
                {shopTeaserMeta.number}
              </span>
              <span>{shopTeaserMeta.eyebrow}</span>
            </div>

            <div className="mt-3 flex items-center gap-4 md:gap-7">
              <h2
                id="shop-teaser-heading"
                data-reveal="heading"
                className="text-[42px] leading-[1.02] font-bold tracking-[-0.045em] text-[#142438] sm:text-[52px] lg:text-[64px]"
              >
                {shopTeaserMeta.line1}
                <br />
                {shopTeaserMeta.line2}
              </h2>

              {/* Sun Yellow starburst sticker (decorative) */}
              <div
                data-sh="sticker"
                aria-hidden="true"
                className="goplay-sticker-wobble relative flex size-[96px] shrink-0 items-center justify-center md:size-[116px]"
              >
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 h-full w-full drop-shadow-sm"
                >
                  <path
                    fill="#FFCC0D"
                    d="M50 2 L59 14 L74 10 L76 25 L91 29 L86 44 L97 55 L85 65 L89 80 L74 82 L68 96 L53 89 L42 98 L34 85 L19 88 L19 73 L5 66 L13 52 L5 39 L19 32 L18 17 L33 19 L40 5 Z"
                  />
                </svg>
                <div className="relative z-10 text-center leading-[1.05] font-extrabold text-[#142438]">
                  <span className="block text-[10.5px] tracking-[0.06em] uppercase">
                    Bulk
                  </span>
                  <span className="block text-[22px] md:text-[26px]">25+</span>
                  <span className="block text-[11px]">pieces</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs + Shop by use */}
          <div data-sh="controls" className="flex flex-col gap-3 lg:items-end">
            <div
              ref={tabBarRef}
              role="tablist"
              aria-label="Shop categories"
              className="inline-flex w-fit items-center rounded-[14px] bg-[#F1F4F8] p-1"
            >
              {SHOP_TABS.map((tab, idx) => {
                const active = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`shop-tab-${tab.id}`}
                    aria-selected={active}
                    aria-controls={`shop-panel-${tab.id}`}
                    onClick={() => handleTabChange(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={cn(
                      "relative h-10.5 cursor-pointer rounded-[11px] px-4 text-[14px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] md:px-5 md:text-[14.5px]",
                      active
                        ? "text-white"
                        : "text-[#4A5B73] hover:text-[#142438]",
                    )}
                  >
                    {active ? (
                      <span
                        data-tab-pill
                        data-flip-id="shop-tab-pill"
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[11px] bg-[#142438]"
                      />
                    ) : null}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-medium text-[#4A5B73]">
                Shop by use
              </span>
              {USE_CHIPS.map((chip) => (
                <Link
                  key={chip.href}
                  href={chip.href}
                  className="inline-flex h-8.5 items-center rounded-full border border-dashed border-[#CBD5E1] px-3.5 text-[12.5px] font-medium text-[#142438] transition-colors hover:border-[#0033B8] hover:text-[#0033B8]"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Cards grid: 4 products + Ink bulk card */}
        <div
          ref={gridRef}
          id={`shop-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`shop-tab-${activeTab}`}
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              isSignedIn={isSignedIn}
              onAddToCart={handleAddToCart}
              className="w-[260px] shrink-0 snap-start lg:w-auto"
            />
          ))}

          {/* Persistent Bulk Orders Ink card */}
          <div
            data-bulk-card
            className="flex w-[260px] shrink-0 snap-start flex-col justify-between rounded-[22px] bg-[#142438] p-6 text-white lg:w-auto"
          >
            <div className="flex items-center" aria-hidden="true">
              {BULK_CIRCLES.map((hex, i) => (
                <span
                  key={hex}
                  className={cn(
                    "size-11 rounded-full border-2 border-[#142438]",
                    i > 0 && "-ml-3",
                  )}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            <div className="mt-6 lg:mt-0">
              <p className="text-[11.5px] font-bold tracking-[0.12em] text-[#FFCC0D] uppercase">
                {shopTeaserMeta.bulkEyebrow}
              </p>
              <h3 className="mt-2 text-[24px] leading-[1.18] font-bold text-white">
                {shopTeaserMeta.bulkTitle}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.55] text-[#C9D6E3]">
                {shopTeaserMeta.bulkText}
              </p>
              <Link
                href={shopTeaserMeta.bulkHref}
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#FFCC0D] px-4 text-[14.5px] font-bold text-[#142438] transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>{shopTeaserMeta.bulkCta}</span>
                <LuArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom trust row */}
        <div className="mt-7 flex flex-col gap-3 text-[14px] text-[#4A5B73] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-1.5">
              <LuFileText className="h-4 w-4 text-[#4A5B73]" aria-hidden="true" />
              <span>GST invoice</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <LuShieldCheck className="h-4 w-4 text-[#4A5B73]" aria-hidden="true" />
              <span>Secure payment</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <LuMapPin className="h-4 w-4 text-[#4A5B73]" aria-hidden="true" />
              <span>Delivery across India</span>
            </span>
            {isDevPreview ? (
              <span className="rounded bg-[#FFF3C4] px-2 py-0.5 text-[10.5px] font-bold text-[#5C4500] uppercase">
                Sample prices
              </span>
            ) : null}
          </div>

          <Link
            href={shopTeaserMeta.shopHref}
            className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#0033B8] hover:text-[#002892]"
          >
            <span>{shopTeaserMeta.shopCta}</span>
            <LuArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Sign-in sheet for signed-out Add to cart */}
      <dialog
        ref={signInDialogRef}
        aria-labelledby="shop-signin-title"
        onCancel={(e) => {
          e.preventDefault();
          setPendingProduct(null);
        }}
        onClick={(e) => {
          if (e.target === signInDialogRef.current) setPendingProduct(null);
        }}
        className="fixed inset-0 z-50 m-auto w-[min(92vw,420px)] rounded-[22px] bg-white p-6 text-[#142438] shadow-2xl backdrop:bg-[#142438]/60 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="shop-signin-title" className="text-[20px] font-bold text-[#142438]">
              Sign in to add to cart
            </h3>
            <p className="mt-1.5 text-[14px] leading-[1.5] text-[#4A5B73]">
              {pendingProduct
                ? `Sign in or create an account to save "${pendingProduct.name}" to your GoPlay cart.`
                : "Sign in or create an account to add items to your GoPlay cart."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPendingProduct(null)}
            aria-label="Close sign in prompt"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#DDE6EB] text-[#4A5B73] hover:text-[#142438]"
          >
            <LuX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            href={
              pendingProduct
                ? `/login?next=${encodeURIComponent(`/#shop`)}&add=${encodeURIComponent(pendingProduct.slug)}`
                : "/login?next=%2F%23shop"
            }
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[11px] bg-[#0033B8] px-4 text-[14px] font-semibold text-white hover:bg-[#002892]"
          >
            <span>Sign in</span>
            <LuArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 w-full items-center justify-center rounded-[11px] border border-[#DDE6EB] px-4 text-[14px] font-semibold text-[#142438] hover:border-[#0033B8]"
          >
            Create an account
          </Link>
        </div>
      </dialog>
    </section>
  );
}

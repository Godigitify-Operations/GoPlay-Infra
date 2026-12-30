"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  LuArrowRight,
  LuCheck,
  LuRuler,
  LuShoppingCart,
  LuX,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { isCustomerLoggedIn } from "@/lib/checkout-session";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import { addGuestCartItem, recordRecentlyViewed } from "../../cart-store";
import type { ShopProduct, ShopSize, ShopTagKey } from "../../types";
import { DevTodoChip } from "./dev-todo-chip";

const TAG_META: Record<ShopTagKey, { label: string; dot: string }> = {
  "name-number": { label: "Name + number", dot: "#5A4FCF" },
  "logo-print": { label: "Logo print", dot: "#5A4FCF" },
  engraving: { label: "Engraving", dot: "#D99A00" },
  "ready-to-ship": { label: "Ready to ship", dot: "#1B9800" },
  "made-to-order": { label: "Made to order", dot: "#64748B" },
  new: { label: "New", dot: "#0033B8" },
};

type ShopItemCardProps = {
  product: ShopProduct;
  compact?: boolean;
  className?: string;
};

export function ShopItemCard({
  product,
  compact = false,
  className,
}: ShopItemCardProps) {
  const router = useRouter();
  const [sizeSheetOpen, setSizeSheetOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [addedLabel, setAddedLabel] = useState<string | null>(null);
  const [stockError, setStockError] = useState<string | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const addedTimerRef = useRef<number>(0);

  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const isQuoteOnly = product.purchaseEligibility === "quote";
  const isOutOfStock = hasVariants
    ? product.variants!.every((v) => v.stock <= 0)
    : typeof product.stock === "number" && product.stock <= 0;

  const hasDiscount =
    !isQuoteOnly &&
    typeof product.mrp === "number" &&
    product.mrp > product.price &&
    product.price > 0;
  const discountPercent = hasDiscount
    ? Math.round(((product.mrp! - product.price) / product.mrp!) * 100)
    : 0;

  const showStars =
    typeof product.approvedReviewCount === "number" &&
    product.approvedReviewCount >= 1 &&
    typeof product.approvedRating === "number";

  const productHref = routes.public.shopItem(product.category, product.slug);
  const tagMeta = product.tag ? TAG_META[product.tag] : null;
  const primaryImage = product.images[0] ?? "/images/photos/trophy-cup.webp";
  const secondaryImage = product.images[1] ?? null;

  useEffect(() => {
    return () => window.clearTimeout(addedTimerRef.current);
  }, []);

  useEffect(() => {
    if (!sizeSheetOpen) return;
    sheetRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSizeSheetOpen(false);
        setStockError(null);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sizeSheetOpen]);

  function flashAdded(label: string) {
    setAddedLabel(label);
    window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setAddedLabel(null), 1800);
  }

  function handlePrimaryAdd() {
    setStockError(null);
    // PRD S2: Add to cart asks a logged-out visitor to log in, then returns to the same product.
    if (!isCustomerLoggedIn()) {
      router.push(
        `${routes.public.login}?next=${encodeURIComponent(productHref)}`,
      );
      return;
    }
    if (hasVariants) {
      setSizeSheetOpen(true);
      return;
    }
    const res = addGuestCartItem(product);
    if (!res.ok) {
      setStockError(res.message);
      return;
    }
    flashAdded("Added");
  }

  function handleSelectSize(size: ShopSize) {
    setStockError(null);
    if (!isCustomerLoggedIn()) {
      router.push(
        `${routes.public.login}?next=${encodeURIComponent(productHref)}`,
      );
      return;
    }
    const res = addGuestCartItem(product, size);
    if (!res.ok) {
      setStockError(res.message);
      return;
    }
    setSizeSheetOpen(false);
    flashAdded(`Added · ${size}`);
  }

  function handleProductOpen() {
    recordRecentlyViewed(product);
  }

  return (
    <article
      className={cn(
        "group/card relative flex flex-col overflow-hidden rounded-[20px] border border-[#E6ECF2] bg-white transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-[#D5DFEA] hover:shadow-[0_18px_38px_-22px_rgba(20,36,56,0.28)]",
        className,
      )}
    >
      <Link
        href={productHref}
        onClick={handleProductOpen}
        style={{ backgroundColor: product.tint }}
        className={cn(
          "relative block w-full overflow-hidden",
          compact ? "h-[172px] sm:h-[220px]" : "h-[180px] sm:h-[260px]",
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.72), transparent 68%)",
          }}
        />

        <Image
          src={primaryImage}
          alt={product.name}
          fill
          sizes={
            compact
              ? "(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 240px"
              : "(max-width: 640px) 46vw, 280px"
          }
          className={cn(
            "object-contain p-4 transition-[transform,opacity] duration-450 ease-out",
            secondaryImage
              ? "group-hover/card:scale-105 group-hover/card:opacity-0"
              : "group-hover/card:scale-105",
            isOutOfStock && "opacity-65 grayscale",
          )}
        />

        {secondaryImage && (
          <Image
            src={secondaryImage}
            alt=""
            aria-hidden="true"
            fill
            sizes={
              compact
                ? "(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 240px"
                : "(max-width: 640px) 46vw, 280px"
            }
            className={cn(
              "object-contain p-4 opacity-0 transition-[transform,opacity] duration-450 ease-out group-hover/card:scale-105 group-hover/card:opacity-100",
              isOutOfStock && "grayscale",
            )}
          />
        )}

        {tagMeta && !isOutOfStock && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10.5px] leading-none font-bold text-[#142438] shadow-[0_4px_12px_rgba(20,36,56,0.08)] backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{ backgroundColor: tagMeta.dot }}
            />
            {tagMeta.label}
          </span>
        )}

        {isOutOfStock && (
          <span className="absolute right-2.5 bottom-2.5 inline-flex items-center rounded-full bg-[#142438] px-2.5 py-1 text-[10.5px] leading-none font-bold text-white">
            Out of stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <p className="text-[11px] font-extrabold tracking-[0.06em] text-[#8A96A5] uppercase">
          {product.categoryLabel}
        </p>

        <Link
          href={productHref}
          onClick={handleProductOpen}
          className="mt-0.5 line-clamp-2 text-[14.5px] leading-[1.3] font-bold text-[#142438] transition-colors hover:text-[#0033B8] sm:line-clamp-1 sm:text-[16px]"
        >
          {product.name}
        </Link>

        {showStars && (
          <p className="mt-1 text-[12px] font-semibold text-[#4A5B73]">
            <span aria-hidden="true" className="text-[#D99A00]">
              ★
            </span>{" "}
            {product.approvedRating!.toFixed(1)}{" "}
            <span className="font-normal text-[#8A96A5]">
              ({product.approvedReviewCount})
            </span>
          </p>
        )}

        <p className="mt-0.5 hidden truncate text-[12.5px] text-[#64748B] sm:block">
          {product.spec}
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2.5">
          <div className="flex flex-wrap items-baseline gap-1.5">
            {isQuoteOnly ? (
              <span className="text-[13.5px] font-bold text-[#4A5B73]">
                Price on quote
              </span>
            ) : (
              <>
                <span className="text-[15.5px] font-extrabold text-[#142438] tabular-nums sm:text-[16.5px]">
                  {formatInr(product.price)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-[12px] text-[#8A96A5] line-through tabular-nums">
                      {formatInr(product.mrp!)}
                    </span>
                    <span className="text-[11.5px] font-extrabold text-[#E6222E] tabular-nums">
                      {discountPercent}% off
                    </span>
                  </>
                )}
              </>
            )}
          </div>

          {product.colours.length > 0 && (
            <div
              aria-label={`${product.colours.length} colours`}
              className="flex items-center gap-1"
            >
              {product.colours.slice(0, 4).map((hex, i) => (
                <span
                  key={`${product.id}-c-${i}`}
                  aria-hidden="true"
                  className="size-2.5 rounded-full ring-1 ring-black/15"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}
        </div>

        {stockError && (
          <p
            role="alert"
            className="mt-1.5 text-[11.5px] font-semibold text-[#E6222E]"
          >
            {stockError}
          </p>
        )}

        <div className="mt-3">
          {isQuoteOnly ? (
            <Link
              href={`/contact?type=shop&product=${encodeURIComponent(product.slug)}`}
              className="inline-flex h-[38px] w-full items-center justify-center gap-1.5 rounded-full border border-[#0033B8] bg-white px-3 text-[13px] font-bold text-[#0033B8] transition-colors hover:bg-[#0033B8] hover:text-white"
            >
              <span>Get a quote</span>
              <LuArrowRight aria-hidden className="size-3.5" />
            </Link>
          ) : isOutOfStock ? (
            <button
              type="button"
              disabled
              className="inline-flex h-[38px] w-full cursor-not-allowed items-center justify-center rounded-full bg-[#EEF2F6] px-3 text-[13px] font-bold text-[#8A96A5]"
            >
              Out of stock
            </button>
          ) : addedLabel ? (
            <button
              type="button"
              onClick={handlePrimaryAdd}
              className="inline-flex h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#E8F5E3] px-3 text-[13px] font-bold text-[#146E00] transition-colors"
            >
              <LuCheck aria-hidden className="size-4" strokeWidth={2.5} />
              <span>{addedLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePrimaryAdd}
              className="inline-flex h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#1B9800] px-3 text-[13px] font-bold text-white transition-colors hover:bg-[#157A00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B9800]"
            >
              <LuShoppingCart aria-hidden className="size-3.5" />
              <span>Add to cart</span>
            </button>
          )}
        </div>
      </div>

      {sizeSheetOpen && hasVariants && (
        <div
          ref={sheetRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={`Choose a size for ${product.name}`}
          className="absolute inset-0 z-20 flex flex-col justify-end bg-[#142438]/40 backdrop-blur-[2px]"
        >
          <div className="rounded-t-[20px] bg-white p-3.5 shadow-[0_-12px_32px_rgba(20,36,56,0.2)]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13.5px] font-extrabold text-[#142438]">
                Choose a size
              </p>
              <button
                type="button"
                onClick={() => {
                  setSizeSheetOpen(false);
                  setStockError(null);
                }}
                aria-label="Close size picker"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#F2F5F9] hover:text-[#142438]"
              >
                <LuX aria-hidden className="size-4" />
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-5 gap-1.5">
              {product.variants!.map((variant) => {
                const disabled = variant.stock <= 0;
                return (
                  <button
                    key={variant.size}
                    type="button"
                    disabled={disabled}
                    aria-disabled={disabled}
                    aria-label={
                      disabled
                        ? `${variant.size}, out of stock`
                        : `Size ${variant.size}`
                    }
                    onClick={() => handleSelectSize(variant.size)}
                    className={cn(
                      "flex h-10 items-center justify-center rounded-[10px] border text-[12.5px] font-bold transition-colors",
                      disabled
                        ? "cursor-not-allowed border-[#E6ECF2] bg-[#F5F7FA] text-[#9AA6B5] line-through"
                        : "cursor-pointer border-[#DCE3EA] bg-white text-[#142438] hover:border-[#1B9800] hover:bg-[#E8F5E3] hover:text-[#146E00]",
                    )}
                  >
                    {variant.size}
                  </button>
                );
              })}
            </div>

            {stockError && (
              <p
                role="alert"
                className="mt-2 text-[11.5px] font-semibold text-[#E6222E]"
              >
                {stockError}
              </p>
            )}

            <button
              type="button"
              onClick={() => setSizeGuideOpen(true)}
              className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-bold text-[#0033B8] hover:underline"
            >
              <LuRuler aria-hidden className="size-3.5" />
              <span>Size guide</span>
            </button>
          </div>
        </div>
      )}

      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Size guide"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#142438]/55 p-4 backdrop-blur-xs"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[20px] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[18px] font-extrabold text-[#142438]">
                Size guide <DevTodoChip label="TODO chart" />
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#F2F5F9]"
              >
                <LuX aria-hidden className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-[#4A5B73]">
              Final chest and length measurements for S–XXL will be added once
              GoPlay confirms the garment chart. Contact our team if you are
              ordering for a school or academy batch.
            </p>
            <button
              type="button"
              onClick={() => setSizeGuideOpen(false)}
              className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full bg-[#142438] text-[13.5px] font-bold text-white"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

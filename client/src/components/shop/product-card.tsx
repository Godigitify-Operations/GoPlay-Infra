"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { LuCheck, LuLock, LuShoppingCart } from "react-icons/lu";

import { gsap, MOTION } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export type ShopCategorySlug = "t-shirts" | "trophies" | "toys";

export type ShopProductCardData = {
  slug: string;
  category: ShopCategorySlug;
  name: string;
  spec: string;
  tag: string;
  /** Integer price in paise from API (e.g. 54900 = ₹549). */
  price: number;
  /** Optional integer MRP in paise from API. "% off" renders ONLY when mrp > price. */
  mrp?: number | null;
  colours: readonly string[];
  tint: string;
  images: {
    front: string;
    back?: string | null;
  };
  /** Optional href override; defaults to /shop/{category}/{slug}. */
  href?: string;
};

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatPaise(paise: number): string {
  return inrFormatter.format(Math.round(paise / 100));
}

type ProductCardProps = {
  product: ShopProductCardData;
  isSignedIn?: boolean;
  onAddToCart?: (product: ShopProductCardData) => void;
  className?: string;
};

export function ProductCard({
  product,
  isSignedIn = false,
  onAddToCart,
  className,
}: ProductCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [added, setAdded] = useState(false);

  const hasDiscount =
    typeof product.mrp === "number" && product.mrp > product.price;
  const discountPct = hasDiscount
    ? Math.round((((product.mrp as number) - product.price) / (product.mrp as number)) * 100)
    : 0;

  const href = product.href ?? `/shop/${product.category}/${product.slug}`;
  const visibleColours = product.colours.slice(0, 4);
  const extraColours = Math.max(0, product.colours.length - 4);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) return;

    const rect = el.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -6;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    gsap.to(el, {
      rotationX: gsap.utils.clamp(-4, 4, rx),
      rotationY: gsap.utils.clamp(-4, 4, ry),
      transformPerspective: 800,
      duration: 0.25,
      ease: "power2.out",
    });
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.35,
      ease: "power3.out",
    });
  };

  const handleAdd = () => {
    if (onAddToCart) {
      onAddToCart(product);
    }
    if (isSignedIn) {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1200);
    }
  };

  const isRasterFront = !product.images.front.endsWith(".svg");
  const isRasterBack = Boolean(
    product.images.back && !product.images.back.endsWith(".svg"),
  );

  return (
    <article
      ref={cardRef}
      data-shop-card
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[22px] border border-[#E3E9EF] bg-white transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_18px_36px_rgba(20,36,56,0.09)] motion-reduce:!transform-none",
        className,
      )}
    >
      {/* Image area (link to product page) */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={cn(
          "relative flex h-[210px] items-center justify-center overflow-hidden sm:h-[225px]",
          !isRasterFront && "p-6",
        )}
        style={{
          background: `radial-gradient(circle at 50% 42%, #FFFFFF 0%, ${product.tint} 100%)`,
        }}
      >
        {/* Status tag top-left */}
        <span className="absolute top-3 left-3 z-10 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#142438] shadow-sm">
          {product.tag}
        </span>

        {/* Discount badge top-right (ONLY when mrp > price) */}
        {hasDiscount && discountPct > 0 ? (
          <span className="absolute top-3 right-3 z-10 rounded-full bg-[#1B9800] px-2.5 py-0.5 text-[11px] font-bold text-white">
            {discountPct}% off
          </span>
        ) : null}

        {/* Front image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images.front}
          alt=""
          loading="lazy"
          sizes="(min-width: 1024px) 20vw, 250px"
          className={cn(
            "relative z-[1] transition-[opacity,transform] duration-450 ease-out motion-reduce:!transition-none",
            isRasterFront
              ? "h-full w-full object-cover"
              : "max-h-[156px] w-auto object-contain",
            product.images.back
              ? "group-hover:scale-105 group-hover:opacity-0"
              : "group-hover:scale-105",
          )}
        />

        {/* Optional hover second image (back / detail) */}
        {product.images.back ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={product.images.back}
            alt=""
            loading="lazy"
            sizes="(min-width: 1024px) 20vw, 250px"
            className={cn(
              "absolute z-[1] scale-95 opacity-0 transition-[opacity,transform] duration-450 ease-out group-hover:scale-100 group-hover:opacity-100 motion-reduce:!transition-none",
              isRasterBack
                ? "inset-0 h-full w-full object-cover"
                : "max-h-[156px] w-auto object-contain",
            )}
          />
        ) : null}
      </Link>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <Link
          href={href}
          className="text-[17.5px] leading-[1.25] font-bold text-[#142438] hover:text-[#0033B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
        >
          {product.name}
        </Link>

        <p className="mt-1 line-clamp-1 text-[13.5px] text-[#4A5B73]">
          {product.spec}
        </p>

        {/* Price + colour dots row */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[20px] font-bold text-[#142438] tabular-nums">
              {formatPaise(product.price)}
            </span>
            {hasDiscount ? (
              <span className="text-[13.5px] text-[#64748B] line-through tabular-nums">
                <span className="sr-only">Original price </span>
                {formatPaise(product.mrp as number)}
              </span>
            ) : null}
          </div>

          {visibleColours.length > 0 ? (
            <div className="flex items-center gap-1" aria-hidden="true">
              {visibleColours.map((hex, i) => (
                <span
                  key={`${hex}-${i}`}
                  className="size-3 rounded-full border border-black/15"
                  style={{ backgroundColor: hex }}
                />
              ))}
              {extraColours > 0 ? (
                <span className="ml-0.5 text-[11px] font-semibold text-[#4A5B73]">
                  +{extraColours}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Add to cart button */}
        <button
          type="button"
          onClick={handleAdd}
          aria-label={`Add ${product.name} to cart`}
          className={cn(
            "mt-4 inline-flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] text-[14px] font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
            added
              ? "bg-[#142438]"
              : "bg-[#1B9800] hover:bg-[#167D00]",
          )}
        >
          {added ? (
            <>
              <LuCheck className="h-4 w-4" strokeWidth={2.8} aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <>
              <LuShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span>Add to cart</span>
            </>
          )}
        </button>

        {!isSignedIn ? (
          <p className="mt-2 flex items-center justify-center gap-1 text-[11.5px] font-medium text-[#4A5B73]">
            <LuLock className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Sign in to buy</span>
          </p>
        ) : null}
      </div>
    </article>
  );
}

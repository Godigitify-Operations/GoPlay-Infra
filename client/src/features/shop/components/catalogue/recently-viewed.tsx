"use client";

import Image from "next/image";
import Link from "next/link";

import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";

import { clearRecentlyViewed, useRecentlyViewed } from "../../cart-store";

export function RecentlyViewed() {
  const items = useRecentlyViewed();

  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-14"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="recently-viewed-heading"
          className="text-[20px] font-extrabold tracking-[-0.02em] text-[#142438] sm:text-[22px]"
        >
          Recently viewed
        </h2>

        <div className="flex items-center gap-3 text-[12px]">
          <span className="hidden text-[#8A96A5] sm:inline">
            Saved on this device only
          </span>
          <button
            type="button"
            onClick={clearRecentlyViewed}
            className="cursor-pointer font-bold text-[#0033B8] hover:underline"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-4 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] sm:grid sm:grid-cols-4 sm:overflow-visible [&::-webkit-scrollbar]:hidden">
        {items.slice(0, 4).map((item) => (
          <Link
            key={item.slug}
            href={routes.public.shopItem(item.category, item.slug)}
            className="flex min-w-[230px] shrink-0 items-center gap-3 rounded-[16px] border border-[#E6ECF2] bg-white p-2.5 transition-colors hover:border-[#CBD5E1] sm:min-w-0"
          >
            <div className="relative size-14 shrink-0 overflow-hidden rounded-[12px] bg-[#F5F7FA]">
              <Image
                src={item.image || "/images/photos/trophy-cup.webp"}
                alt={item.name}
                fill
                sizes="56px"
                className="object-contain p-1.5"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-bold text-[#142438]">
                {item.name}
              </p>
              <p className="mt-0.5 text-[12.5px] font-semibold text-[#4A5B73] tabular-nums">
                {item.purchaseEligibility === "quote"
                  ? "Price on quote"
                  : formatInr(item.price)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

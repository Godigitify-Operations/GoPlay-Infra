"use client";

import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import { recordRecentlyViewed } from "../../cart-store";
import type { ShopProduct } from "../../types";

type CategoryPanelProps = {
  id: string;
  title: string;
  titleColor: string;
  subtitle: string;
  categoryHref: string;
  seeAllLabel: string;
  seeAllTint: string;
  items: readonly ShopProduct[];
};

function CategoryPanel({
  id,
  title,
  titleColor,
  subtitle,
  categoryHref,
  seeAllLabel,
  seeAllTint,
  items,
}: CategoryPanelProps) {
  const displayItems = items.slice(0, 4);
  const showSeeAllTile = displayItems.length < 4;

  return (
    <div className="flex flex-col rounded-[24px] border border-[#E6ECF2] bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id={id}
            style={{ color: titleColor }}
            className="text-[22px] leading-[1.15] font-extrabold tracking-[-0.025em] sm:text-[26px]"
          >
            {title}.{" "}
            <span className="font-semibold text-[#8A96A5]">{subtitle}</span>
          </h2>
        </div>

        <Link
          href={categoryHref}
          aria-label={seeAllLabel}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#142438] text-white transition-colors hover:bg-[#0033B8]"
        >
          <LuArrowRight aria-hidden className="size-4" />
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
        {displayItems.map((item) => {
          const isQuote = item.purchaseEligibility === "quote";
          const isOut = typeof item.stock === "number" && item.stock <= 0;
          const hasMrp =
            !isQuote &&
            typeof item.mrp === "number" &&
            item.mrp > item.price &&
            item.price > 0;

          return (
            <Link
              key={item.id}
              href={routes.public.shopItem(item.category, item.slug)}
              onClick={() => recordRecentlyViewed(item)}
              className="group/mini flex flex-col overflow-hidden rounded-[16px] border border-[#EDF1F5] bg-white transition-[transform,box-shadow] duration-250 hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-18px_rgba(20,36,56,0.28)]"
            >
              <div
                style={{ backgroundColor: item.tint }}
                className="relative h-[138px] w-full overflow-hidden sm:h-[172px]"
              >
                <Image
                  src={item.images[0] ?? "/images/photos/trophy-cup.webp"}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 44vw, 280px"
                  className={cn(
                    "object-contain p-4 transition-transform duration-300 group-hover/mini:scale-105",
                    isOut && "opacity-60 grayscale",
                  )}
                />
                {isOut && (
                  <span className="absolute right-2 bottom-2 rounded-full bg-[#142438] px-2 py-0.5 text-[10px] font-bold text-white">
                    Out of stock
                  </span>
                )}
              </div>

              <div className="p-3">
                <p className="truncate text-[14px] font-bold text-[#142438] group-hover/mini:text-[#0033B8]">
                  {item.name}
                </p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  {isQuote ? (
                    <span className="text-[12.5px] font-semibold text-[#4A5B73]">
                      Price on quote
                    </span>
                  ) : (
                    <>
                      <span className="text-[14px] font-extrabold text-[#142438] tabular-nums">
                        {formatInr(item.price)}
                      </span>
                      {hasMrp && (
                        <span className="text-[11.5px] text-[#8A96A5] line-through tabular-nums">
                          {formatInr(item.mrp!)}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            </Link>
          );
        })}

        {showSeeAllTile && (
          <Link
            href={categoryHref}
            style={{ backgroundColor: seeAllTint }}
            className="flex min-h-[196px] flex-col items-center justify-center gap-2 rounded-[16px] border border-[#DCE8DA] p-4 text-center transition-colors hover:brightness-97 sm:min-h-[234px]"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-white text-[#1B9800] shadow-xs">
              <LuArrowRight aria-hidden className="size-4" />
            </span>
            <span className="text-[14px] font-extrabold text-[#146E00]">
              {seeAllLabel}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}

type ShopCategoryBlocksProps = {
  products: readonly ShopProduct[];
};

export function ShopCategoryBlocks({ products }: ShopCategoryBlocksProps) {
  const trophies = products.filter((p) => p.category === "trophies");
  const furniture = products.filter((p) => p.category === "furniture");

  return (
    <section
      aria-label="Trophies and furniture collections"
      className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-14"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <CategoryPanel
          id="trophies-block-heading"
          title="Trophies and medals"
          titleColor="#B88200"
          subtitle="For sports day."
          categoryHref={routes.public.shopCategory("trophies")}
          seeAllLabel="See all trophies"
          seeAllTint="#FFF6D6"
          items={trophies}
        />
        <CategoryPanel
          id="furniture-block-heading"
          title="Furniture for schools"
          titleColor="#1B9800"
          subtitle="Desks, chairs, benches."
          categoryHref={routes.public.shopCategory("furniture")}
          seeAllLabel="See all furniture"
          seeAllTint="#E8F6E6"
          items={furniture}
        />
      </div>
    </section>
  );
}

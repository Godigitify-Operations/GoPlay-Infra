"use client";

import Link from "next/link";
import { useState } from "react";
import { LuArrowRight } from "react-icons/lu";

import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import type { ShopCategoryKey, ShopProduct } from "../../types";
import { ShopItemCard } from "./shop-item-card";

type TabValue = "all" | ShopCategoryKey;

const TABS: readonly { value: TabValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "t-shirts", label: "T-shirts" },
  { value: "trophies", label: "Trophies" },
  { value: "furniture", label: "Furniture" },
];

type PopularItemsProps = {
  products: readonly ShopProduct[];
};

export function PopularItems({ products }: PopularItemsProps) {
  const [activeTab, setActiveTab] = useState<TabValue>("all");

  const featured = products.filter((p) => p.featured);
  const filtered =
    activeTab === "all"
      ? featured.slice(0, 10)
      : featured.filter((p) => p.category === activeTab).slice(0, 10);

  const viewAllHref =
    activeTab === "all"
      ? routes.public.shopCategory("all")
      : routes.public.shopCategory(activeTab);

  return (
    <section
      aria-labelledby="popular-now-heading"
      className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-14"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2
            id="popular-now-heading"
            className="text-[24px] leading-[1.15] font-extrabold tracking-[-0.03em] text-[#0033B8] sm:text-[32px]"
          >
            Popular now.{" "}
            <span className="font-semibold text-[#8A96A5]">
              Ready to ship from our workshop.
            </span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter popular products"
            className="flex flex-wrap items-center gap-1.5"
          >
            {TABS.map((tab) => {
              const isActive = tab.value === activeTab;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.value)}
                  className={cn(
                    "inline-flex h-[34px] cursor-pointer items-center rounded-full border px-3.5 text-[13px] font-bold transition-colors",
                    isActive
                      ? "border-[#142438] bg-[#142438] text-white"
                      : "border-[#DCE3EA] bg-white text-[#142438] hover:border-[#94A3B8]",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Link
            href={viewAllHref}
            className="ml-1 hidden items-center gap-1 text-[13.5px] font-bold text-[#0033B8] hover:underline lg:inline-flex"
          >
            <span>View all</span>
            <LuArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>
      </div>

      <div
        key={activeTab}
        className="shop-tab-fade mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5"
      >
        {filtered.map((product, index) => (
          <ShopItemCard
            key={product.id}
            product={product}
            compact
            className={index >= 6 ? "hidden lg:flex" : undefined}
          />
        ))}
      </div>

      <div className="mt-4 lg:hidden">
        <Link
          href={viewAllHref}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-[#DCE3EA] bg-white text-[13.5px] font-bold text-[#142438]"
        >
          <span>View all products</span>
          <LuArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}

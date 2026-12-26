"use client";

import Link from "next/link";
import { LuArrowRight, LuCamera, LuHouse, LuSun } from "react-icons/lu";

import type { ProductGroupConfig, ProductRecord } from "@/content/products";
import { canBuyOnline, getSettingLabel } from "@/lib/products-filter";

type ProductCardProps = {
  product: ProductRecord;
  group: Pick<
    ProductGroupConfig,
    "cardTag" | "dot" | "labelColor" | "tint" | "hideSettingPill"
  >;
  showTags: boolean;
};

export function ProductCard({ product, group, showTags }: ProductCardProps) {
  const settingInfo = getSettingLabel(product.setting);
  const labelColor = group.labelColor ?? group.dot;
  const isOnline = showTags && canBuyOnline(product.buy);
  const hideSetting = Boolean(group.hideSettingPill);
  const detailHref = `/products/${product.slug}`;
  const actionHref = isOnline
    ? `/shop`
    : `/quote?product=${encodeURIComponent(product.slug)}`;
  const actionLabel = isOnline ? "Buy now" : "Get a quote";

  return (
    <article
      data-pb-card
      className="group relative flex h-full flex-col overflow-hidden rounded-[18px] border border-[#E3E7E2] bg-white transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_20px_42px_rgba(11,22,38,0.1)]"
    >
      {/* Inset media box */}
      <div className="p-2 pb-0">
        <div
          className="relative h-[104px] w-full overflow-hidden rounded-[12px] sm:h-[176px]"
          style={!product.image ? { backgroundColor: group.tint } : undefined}
        >
          {product.image ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={product.image}
              alt={`${product.name} product photo`}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-2 text-center">
              <LuCamera
                className="h-5 w-5 sm:h-6 sm:w-6"
                style={{ color: labelColor }}
                aria-hidden="true"
              />
              <span
                className="text-[9.5px] font-bold uppercase tracking-[0.08em] sm:text-[10.5px]"
                style={{ color: labelColor }}
              >
                Photo coming soon
              </span>
            </div>
          )}

          {/* Top-right Buy online pill (Shop items only) */}
          {isOnline ? (
            <span className="absolute right-2 top-2 rounded-full bg-[#FFCC0D] px-2.5 py-0.5 text-[10px] font-bold text-[#142438] shadow-xs sm:text-[10.5px]">
              Buy online
            </span>
          ) : null}

          {/* Bottom-left setting badge (hidden for Merchandise) */}
          {showTags && !hideSetting ? (
            <span className="absolute bottom-2 left-2 hidden items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#142438] shadow-xs backdrop-blur-xs sm:inline-flex">
              {settingInfo.icon === "home" ? (
                <LuHouse className="h-3 w-3 text-[#4A5B73]" aria-hidden="true" />
              ) : (
                <LuSun className="h-3 w-3 text-[#4A5B73]" aria-hidden="true" />
              )}
              <span>{settingInfo.label}</span>
            </span>
          ) : null}
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p
          className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] sm:text-[10.5px]"
          style={{ color: labelColor }}
        >
          <span
            aria-hidden="true"
            className="hidden h-1.5 w-1.5 rounded-full sm:inline-block"
            style={{ backgroundColor: group.dot }}
          />
          <span>{group.cardTag}</span>
        </p>

        <h3 className="mt-1 text-[15px] font-extrabold leading-[1.2] text-[#142438] sm:text-[19px]">
          <Link
            href={detailHref}
            className="after:absolute after:inset-0 after:content-[''] sm:after:content-none hover:text-[#0033B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8]"
          >
            {product.name}
          </Link>
        </h3>

        {/* Desktop summary (min-height keeps rows even) */}
        <p className="mt-1.5 hidden min-h-[2.9em] line-clamp-2 text-[13.5px] leading-[1.45] text-[#4A5B73] sm:block">
          {product.summary}
        </p>

        {/* Mobile line: Indoor/Outdoor setting, or "Sold in the Shop" for Merchandise */}
        {hideSetting ? (
          <p className="mt-1.5 text-[11.5px] font-medium text-[#5A6B80] sm:hidden">
            Sold in the Shop
          </p>
        ) : showTags ? (
          <p className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#5A6B80] sm:hidden">
            {settingInfo.icon === "home" ? (
              <LuHouse className="h-3 w-3" aria-hidden="true" />
            ) : (
              <LuSun className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{settingInfo.label}</span>
          </p>
        ) : null}

        {/* Footer */}
        <div className="relative z-10 mt-auto flex items-center justify-between gap-2 border-t border-[#ECEFE9] pt-2.5 sm:mt-4 sm:pt-3">
          <Link
            href={detailHref}
            className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#142438] transition-colors hover:text-[#0033B8] sm:text-[13px]"
          >
            <span className="sm:hidden">Details</span>
            <span className="hidden sm:inline">View details</span>
            <LuArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>

          <Link
            href={actionHref}
            className="hidden h-8 items-center justify-center rounded-full bg-[#F1F4F1] px-3.5 text-[12px] font-bold text-[#142438] transition-colors duration-200 group-hover:bg-[#FFCC0D] hover:bg-[#FFCC0D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0033B8] sm:inline-flex"
          >
            {actionLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}

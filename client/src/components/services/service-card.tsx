"use client";

import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import type { ServiceGroupConfig, ServiceRecord } from "@/content/services";
import { cn } from "@/lib/utils";

export type ServiceCardLayout = "row-3" | "row-2" | "full";

type ServiceCardProps = {
  service: ServiceRecord;
  group: ServiceGroupConfig;
  /** 1-based index within its group ("01", "02", ...). */
  number: string;
  layout: ServiceCardLayout;
};

const HEIGHT_CLASS: Record<ServiceCardLayout, string> = {
  "row-3": "h-[230px] lg:h-[320px]",
  "row-2": "h-[230px] lg:h-[300px]",
  full: "h-[230px] lg:h-[360px]",
};

export function ServiceCard({
  service,
  group,
  number,
  layout,
}: ServiceCardProps) {
  const detailHref = `/services/${service.slug}`;
  const quoteHref = `/quote?service=${service.slug}`;
  const hasPhoto = Boolean(service.image);

  return (
    <article
      data-service-card
      className={cn(
        "srv-v3-card group relative flex flex-col justify-between overflow-hidden rounded-[24px] p-5 will-change-transform sm:p-6",
        HEIGHT_CLASS[layout],
        hasPhoto
          ? "bg-[#142438] text-white shadow-[0_14px_34px_-18px_rgba(11,22,38,0.28)]"
          : "border border-black/[0.05] text-[#142438] shadow-[0_8px_24px_-18px_rgba(11,22,38,0.12)]",
      )}
      style={hasPhoto ? undefined : { backgroundColor: group.tint }}
    >
      {/* PHOTO CARD BACKGROUND: full-bleed Ken Burns photo + dark readability fade */}
      {service.image ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="srv-v3-kb relative h-full w-full will-change-transform">
              <Image
                src={service.image}
                alt=""
                fill
                loading="lazy"
                sizes={
                  layout === "full"
                    ? "(min-width: 1024px) 1280px, 100vw"
                    : layout === "row-2"
                      ? "(min-width: 1024px) 620px, 100vw"
                      : "(min-width: 1024px) 410px, 100vw"
                }
                className="object-cover"
              />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(11,22,38,0.18) 0%, rgba(11,22,38,0.16) 36%, rgba(11,22,38,0.78) 74%, rgba(11,22,38,0.94) 100%)",
            }}
          />
        </>
      ) : (
        /* TINT CARD BACKGROUND (TODO photo): subtle dot texture + big faint number */
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(${group.dot}30 1.4px, transparent 1.4px)`,
              backgroundSize: "16px 16px",
              maskImage:
                "radial-gradient(ellipse 75% 75% at 100% 0%, #000 0%, transparent 72%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 75% at 100% 0%, #000 0%, transparent 72%)",
            }}
          />
          <span
            aria-hidden="true"
            className="srv-v3-big-num pointer-events-none absolute right-5 bottom-[-18px] text-[120px] leading-none font-extrabold tracking-[-0.06em] tabular-nums opacity-[0.09] will-change-transform select-none sm:text-[148px] lg:text-[170px]"
            style={{ color: group.dot }}
          >
            {number}
          </span>
        </>
      )}

      {/* White diagonal light sweep crossing once on hover */}
      <div
        aria-hidden="true"
        className="srv-v3-sweep pointer-events-none absolute inset-y-0 left-0 z-10 w-[40%]"
        style={{
          background: hasPhoto
            ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)"
            : "linear-gradient(90deg, transparent, rgba(255,255,255,0.58), transparent)",
        }}
      />

      {/* Top pills row: number pill (+ "PHOTO TO COME" on tint cards) */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex h-7 min-w-[34px] items-center justify-center rounded-full px-2.5 text-[11.5px] font-bold tabular-nums",
            hasPhoto
              ? "border border-white/25 bg-white/18 text-white backdrop-blur-md"
              : "bg-white text-[#142438] shadow-[0_1px_4px_rgba(11,22,38,0.08)]",
          )}
        >
          {number}
        </span>

        {!hasPhoto && (
          <span className="inline-flex h-7 items-center rounded-full bg-white px-3 text-[10px] font-bold tracking-[0.09em] text-[#4A5B73] uppercase shadow-[0_1px_4px_rgba(11,22,38,0.08)]">
            Photo to come
          </span>
        )}
      </div>

      {/* Bottom copy + actions (no group label, no stage chips) */}
      <div className="relative z-10 mt-auto">
        <h3
          className={cn(
            "text-[21px] leading-[1.12] font-extrabold tracking-[-0.03em] sm:text-[25px]",
            hasPhoto ? "text-white" : "text-[#142438]",
          )}
        >
          {/* Stretched link so the whole card navigates to /services/<slug> without nested links */}
          <Link
            href={detailHref}
            className="outline-none after:absolute after:inset-0 focus-visible:after:rounded-[24px] focus-visible:after:ring-2 focus-visible:after:ring-[#0033B8] focus-visible:after:ring-inset"
          >
            {service.name}
          </Link>
        </h3>

        <p
          className={cn(
            "mt-1.5 line-clamp-2 max-w-[44ch] text-[13.5px] leading-[1.45] sm:text-[14.5px]",
            hasPhoto ? "text-white/85" : "text-[#4A5B73]",
          )}
        >
          {service.summary}
        </p>

        <div className="mt-4 flex items-center gap-4">
          <Link
            href={quoteHref}
            className={cn(
              "relative z-20 inline-flex h-9 items-center justify-center rounded-full px-4 text-[13px] font-bold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
              hasPhoto
                ? "bg-white text-[#142438] group-hover:bg-[#FFCC0D] group-hover:text-[#142438]"
                : "bg-[#142438] text-white group-hover:bg-[#FFCC0D] group-hover:text-[#142438]",
            )}
          >
            Get a quote
          </Link>

          <span
            aria-hidden="true"
            className={cn(
              "inline-flex items-center gap-1 text-[13px] font-bold",
              hasPhoto ? "text-white" : "text-[#142438]",
            )}
          >
            <span>Details</span>
            <LuArrowRight className="srv-v3-arrow size-3.5 transition-transform duration-200" />
          </span>
        </div>
      </div>
    </article>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { LuArrowRight, LuCamera } from "react-icons/lu";

import type { ServiceGroupConfig, ServiceRecord } from "@/content/services";

type ServiceCardProps = {
  service: ServiceRecord;
  group: ServiceGroupConfig;
};

export function ServiceCard({ service, group }: ServiceCardProps) {
  const labelColor = group.labelColor ?? group.dot;
  const detailHref = `/services/${service.slug}`;
  const quoteHref = `/quote?service=${service.slug}`;

  return (
    <article
      data-service-card
      className="group relative grid h-full grid-cols-[112px_1fr] gap-3.5 overflow-hidden rounded-[22px] border border-[#E3E8E2] bg-white p-3 shadow-[0_2px_10px_rgba(11,22,38,0.03)] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-[#CDD5CC] hover:shadow-[0_18px_36px_-18px_rgba(11,22,38,0.18)] sm:grid-cols-[196px_1fr] sm:gap-5 sm:p-3.5 lg:grid-cols-[172px_1fr] xl:grid-cols-[204px_1fr]"
    >
      {/* Left photo frame */}
      <Link
        href={detailHref}
        tabIndex={-1}
        aria-hidden="true"
        className="relative h-full min-h-[118px] w-full overflow-hidden rounded-[15px] ring-1 ring-black/[0.05] sm:min-h-[170px]"
        style={{ backgroundColor: group.tint }}
      >
        {service.image ? (
          <Image
            src={service.image}
            alt=""
            fill
            loading="lazy"
            sizes="(min-width: 1280px) 220px, (min-width: 640px) 200px, 120px"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-2 text-center">
            <LuCamera
              aria-hidden
              className="size-5 opacity-75"
              style={{ color: labelColor }}
              strokeWidth={1.8}
            />
            <span
              className="text-[9px] font-bold tracking-[0.08em] uppercase sm:text-[9.5px]"
              style={{ color: labelColor }}
            >
              Photo coming soon
            </span>
          </div>
        )}
        {/* Soft hover gleam */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </Link>

      {/* Right editorial details column */}
      <div className="flex min-w-0 flex-col justify-between py-0.5 sm:py-1">
        <div>
          <p
            className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.11em] uppercase sm:text-[10.5px]"
            style={{ color: labelColor }}
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: group.dot }}
            />
            <span>{group.cardTag}</span>
          </p>

          <h3 className="mt-1.5 text-[15.5px] leading-[1.2] font-extrabold tracking-[-0.025em] text-[#142438] transition-colors duration-200 group-hover:text-[#0033B8] sm:text-[18px]">
            <Link
              href={detailHref}
              className="outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-[#0033B8] focus-visible:ring-offset-2"
            >
              {service.name}
            </Link>
          </h3>

          <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.45] text-[#4A5B73] sm:text-[13.5px]">
            {service.summary}
          </p>

          {/* 4 stage chips (desktop/tablet) */}
          <div
            aria-label="Stages included"
            className="mt-3 hidden flex-wrap gap-1.5 sm:flex"
          >
            {service.stages.map((stage) => (
              <span
                key={stage}
                className="rounded-full border border-[#E5EAE5] bg-[#F7F8F6] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#3B4C62]"
              >
                {stage}
              </span>
            ))}
          </div>
        </div>

        {/* Clean action footer */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-2 border-t border-[#F0F2EF] pt-2.5 sm:mt-4 sm:pt-3">
          <Link
            href={quoteHref}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F4F1] px-3.5 py-1.5 text-[12.5px] font-bold text-[#142438] transition-colors duration-200 hover:bg-[#FFCC0D] group-hover:bg-[#FFCC0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:text-[13px]"
          >
            <span>Get a quote</span>
            <LuArrowRight
              aria-hidden
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>

          <Link
            href={detailHref}
            className="hidden text-[13px] font-semibold text-[#0033B8] underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:inline"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

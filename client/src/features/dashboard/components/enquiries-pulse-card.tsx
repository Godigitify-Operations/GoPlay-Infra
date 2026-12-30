"use client";

import { useState } from "react";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi2";

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { adminCopy } from "@/content/en/admin";
import type { RevenueTrendPoint } from "@/features/dashboard/types";
import { formatNumber, formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface EnquiriesPulseCardProps {
  data: RevenueTrendPoint[];
}

const WINDOW_SIZE = 7;

export function EnquiriesPulseCard({ data }: EnquiriesPulseCardProps) {
  const maxOffset = Math.max(0, data.length - WINDOW_SIZE);
  const [offset, setOffset] = useState(maxOffset);

  const clampedOffset = Math.min(Math.max(0, offset), maxOffset);
  const recent = data.slice(clampedOffset, clampedOffset + WINDOW_SIZE);
  const canGoPrev = clampedOffset > 0;
  const canGoNext = clampedOffset < maxOffset;

  const maxEnquiries = Math.max(...recent.map((point) => point.enquiries), 1);
  const totalEnquiries = recent.reduce((sum, point) => sum + point.enquiries, 0);
  const avgEnquiries =
    recent.length > 0 ? Math.round((totalEnquiries / recent.length) * 10) / 10 : 0;

  const peakIndex = Math.max(
    0,
    recent.findIndex((point) => point.enquiries === maxEnquiries),
  );
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const activeIndex = hoveredIndex ?? peakIndex;
  const activePoint = recent[activeIndex];

  return (
    <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
      <CardContent className="flex flex-col gap-4 px-5 py-0">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <CardTitle className="text-base font-semibold">
              {adminCopy.dashboard.charts.enquiriesPulseTitle}
            </CardTitle>
            <CardDescription>
              {adminCopy.dashboard.charts.enquiriesPulseDescription}
            </CardDescription>
          </div>
          <div className="flex shrink-0 items-start gap-2.5">
            <div className="flex items-center gap-1 pt-0.5">
              <button
                type="button"
                disabled={!canGoPrev}
                onClick={() => {
                  setOffset((prev) => Math.max(0, prev - 1));
                  setHoveredIndex(null);
                }}
                aria-label={adminCopy.dashboard.charts.prevPeriodLabel}
                className="flex size-6 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
              >
                <HiOutlineChevronLeft className="size-3.5" />
              </button>
              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => {
                  setOffset((prev) => Math.min(maxOffset, prev + 1));
                  setHoveredIndex(null);
                }}
                aria-label={adminCopy.dashboard.charts.nextPeriodLabel}
                className="flex size-6 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
              >
                <HiOutlineChevronRight className="size-3.5" />
              </button>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold leading-none tracking-tight tabular-nums text-foreground">
                {formatNumber(activePoint ? activePoint.enquiries : totalEnquiries)}
              </p>
              <p className="mt-1 text-[11px] font-medium text-muted-foreground">
                {activePoint ? formatShortDate(activePoint.date) : ""}
              </p>
            </div>
          </div>
        </div>
        {/* Capsule bar track with diagonal hatch background */}
        <div className="flex h-36 items-end justify-between gap-2.5 px-1">
          {recent.map((point, index) => {
            const pct =
              point.enquiries > 0
                ? Math.max(12, Math.round((point.enquiries / maxEnquiries) * 100))
                : 0;
            const isPeak =
              point.enquiries > 0 && point.enquiries === maxEnquiries;
            const isActive = index === activeIndex;
            const dayLabel =
              formatShortDate(point.date).split(" ")[0] ?? point.date;

            return (
              <button
                key={point.date}
                type="button"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(index)}
                onBlur={() => setHoveredIndex(null)}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
                aria-label={`${formatShortDate(point.date)}: ${point.enquiries} ${adminCopy.dashboard.charts.gaugeCountSuffix}`}
              >
                <div
                  className="relative flex h-28 w-full max-w-8 items-end overflow-hidden rounded-full"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(-45deg, transparent, transparent 4px, var(--border) 4px, var(--border) 6px)",
                  }}
                >
                  <div
                    className={cn(
                      "w-full rounded-full transition-all duration-200",
                      isPeak
                        ? "bg-chart-peak"
                        : isActive
                          ? "bg-chart-2"
                          : "bg-chart-1/85 group-hover:bg-chart-2",
                    )}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span
                  className={cn(
                    "text-[11px] font-medium tabular-nums transition-colors",
                    isActive
                      ? "text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {dayLabel}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-full bg-chart-1" />
            <span className="font-semibold tabular-nums text-foreground">
              {formatNumber(totalEnquiries)}
            </span>
            {adminCopy.dashboard.charts.gaugeCountSuffix}
          </span>
          <span className="text-muted-foreground">
            <span className="font-semibold tabular-nums text-foreground">
              {avgEnquiries}
            </span>{" "}
            {adminCopy.dashboard.charts.enquiriesPulseAvgLabel}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

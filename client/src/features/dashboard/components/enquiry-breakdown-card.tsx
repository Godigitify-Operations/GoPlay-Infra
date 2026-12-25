"use client";

import { useState } from "react";

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { adminCopy } from "@/content/en/admin";
import type { EnquiryStatusSlice } from "@/features/dashboard/types";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

interface EnquiryBreakdownCardProps {
  slices: EnquiryStatusSlice[];
}

type SegmentId = "won" | "inProgress" | "new" | "lost";

interface GaugeSegment {
  id: SegmentId;
  label: string;
  count: number;
  percent: number;
  stroke: string;
  isHatched?: boolean;
  dotClass: string;
  statuses: EnquiryStatusSlice[];
}

const IN_PROGRESS_STATUSES = new Set(["contacted", "site_visit", "quoted"]);

const SVG_WIDTH = 260;
const SVG_HEIGHT = 138;
const CENTER_X = SVG_WIDTH / 2;
const CENTER_Y = 118;
const RADIUS = 96;
const STROKE_WIDTH = 28;
const HALF_CIRCUMFERENCE = Math.PI * RADIUS;

export function EnquiryBreakdownCard({ slices }: EnquiryBreakdownCardProps) {
  const [activeSegment, setActiveSegment] = useState<SegmentId | null>(null);

  const total = slices.reduce((sum, slice) => sum + slice.count, 0);
  const wonSlices = slices.filter((slice) => slice.status === "won");
  const inProgressSlices = slices.filter((slice) =>
    IN_PROGRESS_STATUSES.has(slice.status),
  );
  const newSlices = slices.filter((slice) => slice.status === "new");
  const lostSlices = slices.filter((slice) => slice.status === "lost");

  const wonCount = wonSlices.reduce((sum, slice) => sum + slice.count, 0);
  const inProgressCount = inProgressSlices.reduce(
    (sum, slice) => sum + slice.count,
    0,
  );
  const newCount = newSlices.reduce((sum, slice) => sum + slice.count, 0);
  const lostCount = lostSlices.reduce((sum, slice) => sum + slice.count, 0);

  const toPercent = (count: number) =>
    total > 0 ? Math.round((count / total) * 100) : 0;

  const hatchId = "enquiryGaugeHatch";

  const segments: GaugeSegment[] = [
    {
      id: "won",
      label: adminCopy.dashboard.charts.gaugeWon,
      count: wonCount,
      percent: toPercent(wonCount),
      stroke: "var(--chart-peak)",
      dotClass: "bg-chart-peak",
      statuses: wonSlices,
    },
    {
      id: "inProgress",
      label: adminCopy.dashboard.charts.gaugeInProgress,
      count: inProgressCount,
      percent: toPercent(inProgressCount),
      stroke: "var(--chart-1)",
      dotClass: "bg-chart-1",
      statuses: inProgressSlices,
    },
    {
      id: "new",
      label: adminCopy.dashboard.charts.gaugePending,
      count: newCount,
      percent: toPercent(newCount),
      stroke: `url(#${hatchId})`,
      isHatched: true,
      dotClass: "border border-muted-foreground/50",
      statuses: newSlices,
    },
    {
      id: "lost",
      label: adminCopy.dashboard.charts.gaugeLost,
      count: lostCount,
      percent: toPercent(lostCount),
      stroke: "var(--destructive)",
      dotClass: "bg-destructive",
      statuses: lostSlices,
    },
  ];

  const focused = segments.find((segment) => segment.id === activeSegment);

  const centerValue = focused ? formatNumber(focused.count) : formatNumber(total);
  const centerLabel = focused
    ? focused.label
    : adminCopy.dashboard.charts.gaugeEngagedLabel;
  const centerSubLabel = focused
    ? `${focused.percent}%`
    : undefined;

  const arcPath = `M ${CENTER_X - RADIUS} ${CENTER_Y} A ${RADIUS} ${RADIUS} 0 0 1 ${CENTER_X + RADIUS} ${CENTER_Y}`;

  const wonLength = total > 0 ? (wonCount / total) * HALF_CIRCUMFERENCE : 0;
  const inProgressLength =
    total > 0 ? (inProgressCount / total) * HALF_CIRCUMFERENCE : 0;
  const newLength = total > 0 ? (newCount / total) * HALF_CIRCUMFERENCE : 0;

  return (
    <Card className="flex w-full flex-col rounded-2xl border-border/60 bg-card shadow-xs">
      <CardContent className="flex flex-col gap-3.5 px-5 py-0">
        <div className="space-y-0.5">
          <CardTitle className="text-base font-semibold">
            {adminCopy.dashboard.charts.enquiryBreakdownTitle}
          </CardTitle>
          <CardDescription>
            {adminCopy.dashboard.charts.enquiryBreakdownDescription}
          </CardDescription>
        </div>
        <div className="relative mx-auto flex w-full max-w-[240px] items-center justify-center">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="w-full overflow-visible"
            role="img"
            aria-label={`${centerValue} ${centerLabel}`}
          >
            <defs>
              <pattern
                id={hatchId}
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="8"
                  stroke="var(--muted-foreground)"
                  strokeWidth="2.6"
                  strokeOpacity="0.45"
                />
              </pattern>
            </defs>

            {/* Full base track: Lost (rightmost tail) */}
            <path
              d={arcPath}
              fill="none"
              stroke="var(--destructive)"
              strokeOpacity="0.85"
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              className="cursor-pointer transition-opacity duration-200"
              style={{
                opacity: activeSegment && activeSegment !== "lost" ? 0.3 : 1,
              }}
              onMouseEnter={() => setActiveSegment("lost")}
              onMouseLeave={() => setActiveSegment(null)}
            />

            {/* Solid card mask behind hatch so Lost doesn't bleed through stripes */}
            {newLength > 0 ? (
              <path
                d={arcPath}
                fill="none"
                stroke="var(--card)"
                strokeWidth={STROKE_WIDTH + 1}
                strokeLinecap="round"
                strokeDasharray={`${wonLength + inProgressLength + newLength} ${HALF_CIRCUMFERENCE * 2}`}
                className="pointer-events-none"
              />
            ) : null}
            {newLength > 0 ? (
              <path
                d={arcPath}
                fill="none"
                stroke={`url(#${hatchId})`}
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
                strokeDasharray={`${wonLength + inProgressLength + newLength} ${HALF_CIRCUMFERENCE * 2}`}
                className="cursor-pointer transition-opacity duration-200"
                style={{
                  opacity: activeSegment && activeSegment !== "new" ? 0.35 : 1,
                }}
                onMouseEnter={() => setActiveSegment("new")}
                onMouseLeave={() => setActiveSegment(null)}
              />
            ) : null}

            {/* In progress segment (brand violet) */}
            {inProgressLength > 0 ? (
              <path
                d={arcPath}
                fill="none"
                stroke="var(--chart-1)"
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
                strokeDasharray={`${wonLength + inProgressLength} ${HALF_CIRCUMFERENCE * 2}`}
                className="cursor-pointer transition-opacity duration-200"
                style={{
                  opacity:
                    activeSegment && activeSegment !== "inProgress" ? 0.35 : 1,
                }}
                onMouseEnter={() => setActiveSegment("inProgress")}
                onMouseLeave={() => setActiveSegment(null)}
              />
            ) : null}

            {/* Won segment (emerald green) */}
            {wonLength > 0 ? (
              <path
                d={arcPath}
                fill="none"
                stroke="var(--chart-peak)"
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
                strokeDasharray={`${wonLength} ${HALF_CIRCUMFERENCE * 2}`}
                className="cursor-pointer transition-opacity duration-200"
                style={{
                  opacity: activeSegment && activeSegment !== "won" ? 0.35 : 1,
                }}
                onMouseEnter={() => setActiveSegment("won")}
                onMouseLeave={() => setActiveSegment(null)}
              />
            ) : null}
          </svg>

          <div className="pointer-events-none absolute inset-x-0 bottom-1.5 flex flex-col items-center text-center">
            <span className="text-4xl font-bold leading-none tracking-tight tabular-nums text-foreground">
              {centerValue}
            </span>
            <span className="mt-1.5 text-xs font-medium text-muted-foreground">
              {centerLabel}
            </span>
            {centerSubLabel ? (
              <span className="mt-0.5 text-[11px] font-semibold tabular-nums text-foreground/80">
                {centerSubLabel}
              </span>
            ) : null}
          </div>
        </div>

        {/* Clean grouped legend list with zero ambiguity */}
        <div className="flex flex-col gap-0.5 border-t border-border/60 pt-2.5">
          {segments.map((segment) => {
            const isSelected = activeSegment === segment.id;
            const showSubStatuses = segment.statuses.length > 1;

            return (
              <button
                key={segment.id}
                type="button"
                onMouseEnter={() => setActiveSegment(segment.id)}
                onMouseLeave={() => setActiveSegment(null)}
                onFocus={() => setActiveSegment(segment.id)}
                onBlur={() => setActiveSegment(null)}
                className={cn(
                  "flex w-full flex-col gap-0.5 rounded-xl px-2.5 py-1.5 text-left transition-colors",
                  isSelected ? "bg-muted" : "hover:bg-muted/50",
                )}
              >
                <div className="flex w-full items-center justify-between gap-3 text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-foreground">
                    <span
                      className={cn(
                        "size-2.5 shrink-0 rounded-full",
                        segment.dotClass,
                      )}
                      style={
                        segment.isHatched
                          ? {
                              backgroundImage:
                                "repeating-linear-gradient(-45deg, transparent, transparent 2px, var(--muted-foreground) 2px, var(--muted-foreground) 3px)",
                              opacity: 0.85,
                            }
                          : undefined
                      }
                    />
                    {segment.label}
                  </span>
                  <span className="flex items-center gap-2 tabular-nums">
                    <span className="font-semibold text-foreground">
                      {formatNumber(segment.count)}
                    </span>
                    <span className="w-8 text-right text-[11px] text-muted-foreground">
                      {segment.percent}%
                    </span>
                  </span>
                </div>

                {showSubStatuses ? (
                  <p className="pl-4.5 text-[11px] text-muted-foreground">
                    {segment.statuses
                      .map(
                        (slice) =>
                          `${adminCopy.statuses.enquiry[slice.status] ?? slice.status} ${formatNumber(slice.count)}`,
                      )
                      .join(" · ")}
                  </p>
                ) : null}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineMapPin,
} from "react-icons/hi2";

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { apiRoutes } from "@/config/api";
import { adminCopy } from "@/content/en/admin";
import {
  formatIsoDateLocal,
  MONTH_OPTIONS,
} from "@/features/dashboard/lib/trend-series";
import type {
  CalendarEventType,
  DashboardCalendarEvent,
} from "@/features/dashboard/types";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface DashboardCalendarCardProps {
  events: DashboardCalendarEvent[];
}

const DEFAULT_SELECTED_ISO = formatIsoDateLocal(new Date());
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const EVENT_TYPE_LABELS: Record<CalendarEventType, string> = {
  site_visit: adminCopy.dashboard.sections.calendar.legendSiteVisit,
  follow_up: adminCopy.dashboard.sections.calendar.legendFollowUp,
  delivery: adminCopy.dashboard.sections.calendar.legendDelivery,
};

interface CalendarDayCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
  colIndex: number;
  rowIndex: number;
}

function buildMonthGrid(year: number, monthIndex: number): CalendarDayCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();

  const raw: Array<{ iso: string; day: number; inCurrentMonth: boolean }> = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const prev = new Date(year, monthIndex - 1, daysInPrevMonth - i);
    raw.push({
      iso: formatIsoDateLocal(prev),
      day: prev.getDate(),
      inCurrentMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const curr = new Date(year, monthIndex, d);
    raw.push({
      iso: formatIsoDateLocal(curr),
      day: d,
      inCurrentMonth: true,
    });
  }

  const targetCount = raw.length <= 35 ? 35 : 42;
  const remaining = targetCount - raw.length;
  for (let d = 1; d <= remaining; d++) {
    const next = new Date(year, monthIndex + 1, d);
    raw.push({
      iso: formatIsoDateLocal(next),
      day: d,
      inCurrentMonth: false,
    });
  }

  return raw.map((cell, index) => ({
    ...cell,
    colIndex: index % 7,
    rowIndex: Math.floor(index / 7),
  }));
}

export function DashboardCalendarCard({ events }: DashboardCalendarCardProps) {
  const copy = adminCopy.dashboard.sections.calendar;

  const initialYear = Number(DEFAULT_SELECTED_ISO.slice(0, 4)) || 2026;
  const initialMonth = (Number(DEFAULT_SELECTED_ISO.slice(5, 7)) || 12) - 1;
  const initialMonthKey = `${initialYear}-${String(initialMonth + 1).padStart(2, "0")}`;

  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [hoveredIso, setHoveredIso] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<{
    monthKey: string;
    events: DashboardCalendarEvent[];
    error: string | null;
  } | null>(null);

  const viewMonthKey = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const isInitialMonth = viewMonthKey === initialMonthKey;

  useEffect(() => {
    if (isInitialMonth) {
      return;
    }

    const controller = new AbortController();
    const url = `${apiRoutes.admin.dashboardCalendar}?month=${encodeURIComponent(viewMonthKey)}`;

    fetch(url, { signal: controller.signal, cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Failed to load calendar (${res.status})`);
        }
        return (await res.json()) as DashboardCalendarEvent[];
      })
      .then((nextEvents) => {
        setLiveResult({ monthKey: viewMonthKey, events: nextEvents, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setLiveResult({
          monthKey: viewMonthKey,
          events: [],
          error: "Unable to load events for this month.",
        });
      });

    return () => controller.abort();
  }, [isInitialMonth, viewMonthKey]);

  const currentResult =
    !isInitialMonth && liveResult?.monthKey === viewMonthKey ? liveResult : null;
  const isLoading = !isInitialMonth && currentResult === null;
  const fetchError = currentResult?.error ?? null;
  const eventsByDate = useMemo(() => {
    const activeEvents = isInitialMonth ? events : (currentResult?.events ?? []);
    const map = new Map<string, DashboardCalendarEvent[]>();
    for (const event of activeEvents) {
      const list = map.get(event.date) ?? [];
      list.push(event);
      map.set(event.date, list);
    }
    return map;
  }, [isInitialMonth, events, currentResult]);

  const cells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const shiftMonth = (direction: -1 | 1) => {
    const next = new Date(viewYear, viewMonth + direction, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setHoveredIso(null);
  };

  const monthLabel = MONTH_OPTIONS[viewMonth]?.label ?? "";

  return (
    <Card className="overflow-visible rounded-2xl border-border/60 bg-card shadow-xs">
      <CardContent className="flex flex-col gap-3.5 overflow-visible px-5 py-0">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5">
            <CardTitle className="text-base font-semibold">
              {copy.title}
            </CardTitle>
            <CardDescription>{copy.description}</CardDescription>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="flex size-7 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground transition-colors hover:border-border hover:text-foreground"
              aria-label={copy.previousMonth}
            >
              <HiOutlineChevronLeft className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="flex size-7 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground transition-colors hover:border-border hover:text-foreground"
              aria-label={copy.nextMonth}
            >
              <HiOutlineChevronRight className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Month label */}
        <div className="text-xs font-semibold text-foreground">
          {monthLabel} {viewYear}
        </div>

        {/* Calendar Grid with hover event popovers */}
        {fetchError ? (
          <p role="alert" className="text-[11px] font-medium text-destructive">
            {fetchError}
          </p>
        ) : null}
        <div className={cn("transition-opacity duration-150", isLoading && "opacity-60")}>
          <div className="mb-0.5 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-0.5 text-[10px] font-medium text-muted-foreground"
              >
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-0.5 text-center">
            {cells.map((cell) => {
              const dayEvents = eventsByDate.get(cell.iso) ?? [];
              const hasEvents = dayEvents.length > 0;
              const isToday = cell.iso === DEFAULT_SELECTED_ISO;
              const isHovered = hoveredIso === cell.iso && hasEvents;

              const popoverAlignClass =
                cell.colIndex <= 1
                  ? "left-0"
                  : cell.colIndex >= 5
                    ? "right-0"
                    : "left-1/2 -translate-x-1/2";
              const popoverVerticalClass =
                cell.rowIndex <= 1 ? "top-full mt-2" : "bottom-full mb-2";

              return (
                <div
                  key={cell.iso}
                  className="relative flex items-center justify-center"
                  onMouseEnter={() => {
                    if (hasEvents) setHoveredIso(cell.iso);
                  }}
                  onMouseLeave={() => setHoveredIso(null)}
                >
                  <button
                    type="button"
                    onFocus={() => {
                      if (hasEvents) setHoveredIso(cell.iso);
                    }}
                    onBlur={() => setHoveredIso(null)}
                    aria-label={
                      hasEvents
                        ? `${formatShortDate(cell.iso)}: ${dayEvents.length} ${dayEvents.length === 1 ? copy.singleEventSuffix : copy.eventsCountSuffix}`
                        : formatShortDate(cell.iso)
                    }
                    className={cn(
                      "mx-auto flex h-9 w-9 flex-col items-center justify-center gap-0.5 rounded-xl text-xs tabular-nums transition-all duration-150",
                      isHovered
                        ? "bg-primary font-semibold text-primary-foreground shadow-md shadow-primary/25"
                        : isToday
                          ? "border border-primary/50 bg-card font-semibold text-foreground hover:bg-primary/5"
                          : hasEvents
                            ? "bg-primary/10 font-semibold text-primary hover:bg-primary/15"
                            : cell.inCurrentMonth
                              ? "text-foreground hover:bg-muted"
                              : "text-muted-foreground/40",
                    )}
                  >
                    <span className="leading-none">{cell.day}</span>
                    {hasEvents && !isToday ? (
                      <span
                        className={cn(
                          "h-0.5 w-3 rounded-full",
                          isHovered ? "bg-primary-foreground" : "bg-chart-1",
                        )}
                      />
                    ) : null}
                  </button>

                  {isHovered ? (
                    <div
                      role="tooltip"
                      className={cn(
                        "pointer-events-none absolute z-50 w-64 rounded-2xl border border-border/70 bg-popover p-3 text-left text-popover-foreground shadow-xl",
                        popoverAlignClass,
                        popoverVerticalClass,
                      )}
                    >
                      <div className="mb-2 flex items-center justify-between border-b border-border/60 pb-1.5 text-xs">
                        <span className="font-semibold text-foreground">
                          {formatShortDate(cell.iso)}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {dayEvents.length}{" "}
                          {dayEvents.length === 1
                            ? copy.singleEventSuffix
                            : copy.eventsCountSuffix}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        {dayEvents.map((event) => (
                          <div
                            key={event.id}
                            className="flex flex-col gap-1 rounded-xl bg-muted/40 p-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-[11px] font-semibold leading-snug text-foreground">
                                {event.title}
                              </p>
                              <span className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                                {EVENT_TYPE_LABELS[event.type]}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
                              <span className="inline-flex items-center gap-1 truncate">
                                <HiOutlineMapPin className="size-3 shrink-0" />
                                {event.location}
                              </span>
                              <span className="shrink-0 tabular-nums">
                                {event.time}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  HiOutlineCalendarDays,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from "react-icons/hi2";

import { SmallTriangleIcon } from "@/features/dashboard/components/small-triangle-icon";
import {
  AVAILABLE_YEARS,
  formatIsoDateLocal,
  MONTH_OPTIONS,
} from "@/features/dashboard/lib/trend-series";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface TrendDatePickerProps {
  value: string;
  onChange: (isoDate: string) => void;
  defaultIsoDate: string;
  ariaLabel: string;
  todayLabel: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

function parseLocalIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  const now = new Date();
  return new Date(y || now.getFullYear(), (m || now.getMonth() + 1) - 1, d || now.getDate());
}

interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}

function buildCalendarGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();

  const cells: CalendarCell[] = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const prevDate = new Date(year, monthIndex - 1, daysInPrevMonth - i);
    cells.push({
      iso: formatIsoDateLocal(prevDate),
      day: prevDate.getDate(),
      inCurrentMonth: false,
    });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const current = new Date(year, monthIndex, day);
    cells.push({
      iso: formatIsoDateLocal(current),
      day,
      inCurrentMonth: true,
    });
  }

  const remaining = 42 - cells.length;
  for (let day = 1; day <= remaining; day++) {
    const nextDate = new Date(year, monthIndex + 1, day);
    cells.push({
      iso: formatIsoDateLocal(nextDate),
      day,
      inCurrentMonth: false,
    });
  }

  return cells;
}

export function TrendDatePicker({
  value,
  onChange,
  defaultIsoDate,
  ariaLabel,
  todayLabel,
}: TrendDatePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"days" | "months">("days");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = useMemo(() => parseLocalIso(value), [value]);
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());

  const handleToggleOpen = () => {
    if (!open) {
      setViewYear(selectedDate.getFullYear());
      setViewMonth(selectedDate.getMonth());
      setViewMode("days");
    }
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const cells = useMemo(
    () => buildCalendarGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const minYear = AVAILABLE_YEARS[0];
  const maxYear = AVAILABLE_YEARS[AVAILABLE_YEARS.length - 1];

  const shiftMonth = (direction: -1 | 1) => {
    const next = new Date(viewYear, viewMonth + direction, 1);
    if (next.getFullYear() < minYear || next.getFullYear() > maxYear) {
      return;
    }
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const monthLabel = MONTH_OPTIONS[viewMonth]?.label ?? "";

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border/70 bg-card px-3 text-xs font-medium text-foreground outline-none transition-colors hover:border-border hover:bg-muted/40 focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/15"
      >
        <HiOutlineCalendarDays className="size-3.5 shrink-0 text-primary" />
        <span className="tabular-nums">
          {formatShortDate(value)} {selectedDate.getFullYear()}
        </span>
        <SmallTriangleIcon open={open} />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label={ariaLabel}
          className="absolute left-0 top-10 z-50 w-[276px] rounded-2xl border border-border/70 bg-popover p-3.5 text-popover-foreground shadow-xl"
        >
          {/* Header */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                setViewMode((prev) => (prev === "days" ? "months" : "days"))
              }
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <span>
                {viewMode === "days" ? `${monthLabel} ${viewYear}` : viewYear}
              </span>
              <SmallTriangleIcon open={viewMode === "months"} />
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  if (viewMode === "months") {
                    setViewYear((y) => Math.max(minYear, y - 1));
                  } else {
                    shiftMonth(-1);
                  }
                }}
                disabled={
                  viewMode === "months"
                    ? viewYear <= minYear
                    : viewYear === minYear && viewMonth === 0
                }
                className="flex size-7 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-35"
                aria-label="Previous"
              >
                <HiOutlineChevronLeft className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (viewMode === "months") {
                    setViewYear((y) => Math.min(maxYear, y + 1));
                  } else {
                    shiftMonth(1);
                  }
                }}
                disabled={
                  viewMode === "months"
                    ? viewYear >= maxYear
                    : viewYear === maxYear && viewMonth === 11
                }
                className="flex size-7 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-35"
                aria-label="Next"
              >
                <HiOutlineChevronRight className="size-3.5" />
              </button>
            </div>
          </div>

          {viewMode === "months" ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-center gap-1.5">
                {AVAILABLE_YEARS.map((year) => (
                  <button
                    key={year}
                    type="button"
                    onClick={() => setViewYear(year)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                      viewYear === year
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {year}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {MONTH_OPTIONS.map((m) => {
                  const isCurrentMonth =
                    viewYear === selectedDate.getFullYear() &&
                    m.value === selectedDate.getMonth();
                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => {
                        setViewMonth(m.value);
                        setViewMode("days");
                      }}
                      className={cn(
                        "rounded-xl py-2 text-xs font-medium transition-colors",
                        m.value === viewMonth
                          ? "bg-primary/15 text-primary font-semibold"
                          : isCurrentMonth
                            ? "bg-muted text-foreground"
                            : "text-foreground hover:bg-muted",
                      )}
                    >
                      {m.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <>
              {/* Weekday labels */}
              <div className="mb-1.5 grid grid-cols-7 text-center">
                {WEEKDAYS.map((day) => (
                  <span
                    key={day}
                    className="py-1 text-[11px] font-medium text-muted-foreground"
                  >
                    {day}
                  </span>
                ))}
              </div>

              {/* Day grid */}
              <div className="grid grid-cols-7 gap-y-1 text-center">
                {cells.map((cell) => {
                  const isSelected = cell.iso === value;
                  const isDefault = cell.iso === defaultIsoDate;
                  const cellYear = Number(cell.iso.slice(0, 4));
                  const isOutOfRange = cellYear < minYear || cellYear > maxYear;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      disabled={isOutOfRange}
                      onClick={() => {
                        onChange(cell.iso);
                        setOpen(false);
                      }}
                      className={cn(
                        "relative mx-auto flex size-8 items-center justify-center rounded-full text-xs tabular-nums transition-colors disabled:opacity-25",
                        isSelected
                          ? "bg-primary font-semibold text-primary-foreground shadow-sm"
                          : isDefault
                            ? "font-semibold text-chart-peak ring-1 ring-chart-peak/60 hover:bg-chart-peak/10"
                            : cell.inCurrentMonth
                              ? "text-foreground hover:bg-muted"
                              : "text-muted-foreground/45 hover:bg-muted/60 hover:text-muted-foreground",
                      )}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Footer */}
          <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5 text-xs">
            <button
              type="button"
              onClick={() => {
                onChange(defaultIsoDate);
                setOpen(false);
              }}
              className="rounded-full px-2.5 py-1 font-medium text-primary transition-colors hover:bg-primary/10"
            >
              {todayLabel}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full px-2.5 py-1 font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

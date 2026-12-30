import { adminConfig } from "@/config/admin";
import type { RevenueTrendPoint, TrendRange } from "@/features/dashboard/types";

const CURRENT_YEAR = new Date().getFullYear();
export const AVAILABLE_YEARS = [
  CURRENT_YEAR - 2,
  CURRENT_YEAR - 1,
  CURRENT_YEAR,
] as const;
export const MIN_YEAR = AVAILABLE_YEARS[0];
export const MAX_YEAR = AVAILABLE_YEARS[AVAILABLE_YEARS.length - 1];
export const DEFAULT_ANCHOR_ISO = (() => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
})();

export const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  value: index,
  label: new Intl.DateTimeFormat(adminConfig.locale, {
    month: "long",
  }).format(new Date(CURRENT_YEAR, index, 1)),
  shortLabel: new Intl.DateTimeFormat(adminConfig.locale, {
    month: "short",
  }).format(new Date(CURRENT_YEAR, index, 1)),
}));

export function formatIsoDateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getStartOfWeek(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day; // Monday start
  copy.setDate(copy.getDate() + diff);
  return copy;
}

export function getWeeksInMonth(
  year: number,
  monthIndex: number,
): Array<{ index: number; start: Date; end: Date; label: string }> {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const lastOfMonth = new Date(year, monthIndex + 1, 0);
  const weeks: Array<{ index: number; start: Date; end: Date; label: string }> =
    [];
  const fmt = new Intl.DateTimeFormat(adminConfig.locale, {
    day: "numeric",
    month: "short",
  });

  let start = getStartOfWeek(firstOfMonth);
  while (start <= lastOfMonth) {
    const end = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + 6,
    );
    weeks.push({
      index: weeks.length,
      start: new Date(start),
      end,
      label: `W${weeks.length + 1} · ${fmt.format(start)} – ${fmt.format(end)}`,
    });
    start = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + 7,
    );
  }

  return weeks;
}

/**
 * Formats live backend trend points for display without fabricating any values.
 */
export function formatTrendPoints(
  range: TrendRange,
  points: RevenueTrendPoint[],
): RevenueTrendPoint[] {
  if (range === "month") {
    return points.map((point) => ({
      ...point,
      label: point.label ?? `${new Date(point.date).getDate()}`,
    }));
  }

  if (range === "week") {
    const weekdayFmt = new Intl.DateTimeFormat(adminConfig.locale, {
      weekday: "short",
      day: "numeric",
    });
    return points.map((point) => {
      const [y, m, d] = point.date.slice(0, 10).split("-").map(Number);
      const localDate = new Date(y || 2026, (m || 1) - 1, d || 1);
      return {
        ...point,
        label: point.label ?? weekdayFmt.format(localDate),
      };
    });
  }

  return points;
}

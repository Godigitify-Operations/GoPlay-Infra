import { adminConfig } from "@/config/admin";
import type { RevenueTrendPoint, TrendRange } from "@/features/dashboard/types";

export const AVAILABLE_YEARS = [2024, 2025, 2026] as const;
export const MIN_YEAR = AVAILABLE_YEARS[0];
export const MAX_YEAR = AVAILABLE_YEARS[AVAILABLE_YEARS.length - 1];
export const DEFAULT_ANCHOR_ISO = `${MAX_YEAR}-12-23`;

export const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  value: index,
  label: new Intl.DateTimeFormat(adminConfig.locale, {
    month: "long",
  }).format(new Date(2026, index, 1)),
  shortLabel: new Intl.DateTimeFormat(adminConfig.locale, {
    month: "short",
  }).format(new Date(2026, index, 1)),
}));

const HOUR_SLOTS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededFactor(seedKey: string): number {
  const hash = hashSeed(seedKey);
  return 0.45 + (hash % 1000) / 1000;
}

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

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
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

function formatHourLabel(hour24: number): string {
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12} ${suffix}`;
}

/**
 * Generates deterministic preview series for any selected day, week, month, or year.
 * Replace with a signed FastAPI fetch once the backend supports range/date queries.
 */
export function buildTrendSeries(
  range: TrendRange,
  anchorDate: Date,
  seedByRange?: Record<TrendRange, RevenueTrendPoint[]>,
): RevenueTrendPoint[] {
  const year = anchorDate.getFullYear();
  const month = anchorDate.getMonth();

  if (range === "year") {
    if (year === 2026 && seedByRange?.year?.length) {
      return seedByRange.year;
    }
    const yearScale = year === 2024 ? 0.78 : year === 2025 ? 0.91 : 1;
    return MONTH_OPTIONS.map((m) => {
      const factor = seededFactor(`year-${year}-${m.value}`);
      return {
        date: `${year}-${String(m.value + 1).padStart(2, "0")}-01`,
        label: m.shortLabel,
        salesPaise: Math.round(38000000 * factor * yearScale),
        enquiries: Math.max(18, Math.round(62 * factor * yearScale)),
      };
    });
  }

  if (range === "month") {
    const totalDays = getDaysInMonth(year, month);
    const seedMap = new Map<string, RevenueTrendPoint>();
    if (year === 2026 && month === 11 && seedByRange?.month) {
      for (const item of seedByRange.month) {
        seedMap.set(item.date.slice(0, 10), item);
      }
    }
    const yearScale = year === 2024 ? 0.8 : year === 2025 ? 0.92 : 1;
    return Array.from({ length: totalDays }, (_, idx) => {
      const d = idx + 1;
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const seeded = seedMap.get(iso);
      if (seeded) {
        return {
          ...seeded,
          label: `${d}`,
        };
      }
      const factor = seededFactor(`month-${iso}`);
      return {
        date: iso,
        label: `${d}`,
        salesPaise: Math.round(3400000 * factor * yearScale),
        enquiries: Math.max(1, Math.round(6.5 * factor * yearScale)),
      };
    });
  }

  if (range === "week") {
    const weekStart = getStartOfWeek(anchorDate);
    const seedMap = new Map<string, RevenueTrendPoint>();
    if (seedByRange?.week) {
      for (const item of seedByRange.week) {
        seedMap.set(item.date.slice(0, 10), item);
      }
    }
    const weekdayFmt = new Intl.DateTimeFormat(adminConfig.locale, {
      weekday: "short",
      day: "numeric",
    });

    return Array.from({ length: 7 }, (_, offset) => {
      const current = new Date(
        weekStart.getFullYear(),
        weekStart.getMonth(),
        weekStart.getDate() + offset,
      );
      const iso = formatIsoDateLocal(current);
      const seeded = seedMap.get(iso);
      if (seeded) {
        return {
          ...seeded,
          label: weekdayFmt.format(current),
        };
      }
      const factor = seededFactor(`week-${iso}`);
      const yearScale =
        current.getFullYear() === 2024
          ? 0.8
          : current.getFullYear() === 2025
            ? 0.92
            : 1;
      return {
        date: iso,
        label: weekdayFmt.format(current),
        salesPaise: Math.round(3700000 * factor * yearScale),
        enquiries: Math.max(1, Math.round(7 * factor * yearScale)),
      };
    });
  }

  // Day range: hourly breakdown
  const iso = formatIsoDateLocal(anchorDate);
  if (iso === "2026-12-23" && seedByRange?.day?.length) {
    return seedByRange.day;
  }
  const yearScale = year === 2024 ? 0.8 : year === 2025 ? 0.92 : 1;
  return HOUR_SLOTS.map((hour) => {
    const factor = seededFactor(`day-${iso}-${hour}`);
    const middayBoost = hour >= 11 && hour <= 17 ? 1.25 : 0.72;
    return {
      date: `${iso}T${String(hour).padStart(2, "0")}:00:00Z`,
      label: formatHourLabel(hour),
      salesPaise: Math.round(310000 * factor * middayBoost * yearScale),
      enquiries: Math.max(0, Math.round(1.1 * factor * middayBoost)),
    };
  });
}

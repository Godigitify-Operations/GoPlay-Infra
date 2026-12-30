"use client";

import { useEffect, useMemo, useState } from "react";
import {
  HiOutlineCheck,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from "react-icons/hi2";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiRoutes } from "@/config/api";
import { adminCopy } from "@/content/en/admin";
import { SmallTriangleIcon } from "@/features/dashboard/components/small-triangle-icon";
import { TrendDatePicker } from "@/features/dashboard/components/trend-date-picker";
import {
  AVAILABLE_YEARS,
  DEFAULT_ANCHOR_ISO,
  formatIsoDateLocal,
  formatTrendPoints,
  getStartOfWeek,
  getWeeksInMonth,
  MAX_YEAR,
  MIN_YEAR,
  MONTH_OPTIONS,
} from "@/features/dashboard/lib/trend-series";
import type { RevenueTrendPoint, TrendRange } from "@/features/dashboard/types";
import {
  formatCompactPaiseToCurrency,
  formatNumber,
  formatPaiseToCurrency,
  formatShortDate,
} from "@/lib/format";
import { cn } from "@/lib/utils";

interface RevenueTrendChartProps {
  dataByRange: Record<TrendRange, RevenueTrendPoint[]>;
}

type MetricMode = "sales" | "enquiries";

function parseLocalIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  const now = new Date();
  return new Date(y || now.getFullYear(), (m || now.getMonth() + 1) - 1, d || now.getDate());
}

const RANGE_OPTIONS: Array<{ id: TrendRange; label: string }> = [
  { id: "day", label: adminCopy.dashboard.charts.rangeDay },
  { id: "week", label: adminCopy.dashboard.charts.rangeWeek },
  { id: "month", label: adminCopy.dashboard.charts.rangeMonth },
  { id: "year", label: adminCopy.dashboard.charts.rangeYear },
];

const SELECT_CLASS =
  "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-border/70 bg-card px-3 text-xs font-medium text-foreground outline-none transition-colors hover:border-border hover:bg-muted/40 focus-visible:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary/15";

const ICON_BTN_CLASS =
  "flex size-8 shrink-0 items-center justify-center rounded-full border border-border/70 bg-card text-muted-foreground transition-colors hover:border-border hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/15";

interface PeriodDropdownProps<T extends string | number> {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
  ariaLabel: string;
  align?: "start" | "center" | "end";
  contentClassName?: string;
}

function PeriodDropdown<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
  align = "start",
  contentClassName,
}: PeriodDropdownProps<T>) {
  const selected = options.find((opt) => opt.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={ariaLabel} className={SELECT_CLASS}>
        <span className="truncate">{selected?.label ?? value}</span>
        <SmallTriangleIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        sideOffset={6}
        className={cn(
          "max-h-64 min-w-[120px] rounded-xl border border-border/70 bg-popover p-1.5 shadow-lg ring-0",
          contentClassName,
        )}
      >
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <DropdownMenuItem
              key={String(option.value)}
              onClick={() => onChange(option.value)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                isSelected
                  ? "bg-primary/10 font-semibold text-primary focus:bg-primary/15 focus:text-primary"
                  : "text-foreground hover:bg-muted focus:bg-muted focus:text-foreground",
              )}
            >
              <span className="truncate">{option.label}</span>
              {isSelected ? (
                <HiOutlineCheck className="size-3.5 shrink-0 text-primary" />
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function computeNiceScale(maxValue: number): { niceMax: number; ticks: number[] } {
  if (maxValue <= 4) {
    return { niceMax: 4, ticks: [0, 1, 2, 3, 4] };
  }
  const rawStep = maxValue / 4;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalized = rawStep / magnitude;
  const niceFactor =
    normalized <= 1
      ? 1
      : normalized <= 2
        ? 2
        : normalized <= 2.5
          ? 2.5
          : normalized <= 5
            ? 5
            : 10;
  const step = Math.max(1, Math.round(niceFactor * magnitude));
  const niceMax = Math.ceil(maxValue / step) * step;
  const ticks: number[] = [];
  for (let tick = 0; tick <= niceMax; tick += step) {
    ticks.push(tick);
  }
  return { niceMax, ticks };
}

interface ChartDatum extends RevenueTrendPoint {
  displayLabel: string;
  axisLabel: string;
  value: number;
  displayValue: string;
  isPeak: boolean;
}

interface CapsuleBarProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  index?: number;
  payload?: ChartDatum;
  activeIndex: number;
  background?: { y?: number | null; height?: number | null };
}

function CapsuleBar({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  index = -1,
  payload,
  activeIndex,
  background,
}: CapsuleBarProps) {
  if (width <= 0 || height <= 0 || !payload) {
    return null;
  }

  const radius = Math.min(width / 2, height / 2);
  const trackY = background?.y ?? 0;
  const trackHeight = background?.height ?? height;
  const trackRadius = Math.min(width / 2, trackHeight / 2);
  const isActive = index === activeIndex;

  let fill = "url(#barVioletGradient)";
  let dotStroke = "var(--chart-1)";

  if (payload.isPeak) {
    fill = "url(#barPeakGradient)";
    dotStroke = "var(--chart-peak)";
  } else if (isActive) {
    fill = "url(#barHoverGradient)";
    dotStroke = "var(--chart-2)";
  }

  const centerX = x + width / 2;
  const badgeText = payload.displayValue;
  const badgeWidth = Math.max(46, badgeText.length * 6.8 + 16);
  const badgeHeight = 22;
  const badgeY = Math.max(2, y - badgeHeight - 10);

  return (
    <g>
      {trackHeight > 0 ? (
        <rect
          x={x}
          y={trackY}
          width={width}
          height={trackHeight}
          rx={trackRadius}
          ry={trackRadius}
          fill="url(#barTrackHatch)"
          stroke="var(--border)"
          strokeWidth={0.75}
          strokeOpacity={0.75}
        />
      ) : null}

      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={radius}
        ry={radius}
        fill={fill}
        className="transition-[opacity,filter] duration-200"
        style={{
          opacity: isActive || payload.isPeak ? 1 : 0.94,
          filter: isActive
            ? "drop-shadow(0 6px 12px color-mix(in oklch, var(--foreground) 12%, transparent))"
            : undefined,
        }}
      />

      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={radius}
        ry={radius}
        fill="url(#barInnerSheen)"
        pointerEvents="none"
      />

      {isActive ? (
        <g pointerEvents="none">
          <rect
            x={centerX - badgeWidth / 2}
            y={badgeY}
            width={badgeWidth}
            height={badgeHeight}
            rx={badgeHeight / 2}
            ry={badgeHeight / 2}
            fill="var(--popover)"
            stroke="var(--border)"
            strokeWidth={1}
            style={{
              filter:
                "drop-shadow(0 3px 8px color-mix(in oklch, var(--foreground) 10%, transparent))",
            }}
          />
          <text
            x={centerX}
            y={badgeY + badgeHeight / 2 + 3.5}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={600}
            fill="var(--popover-foreground)"
          >
            {badgeText}
          </text>
          <circle
            cx={centerX}
            cy={y + 4}
            r={Math.min(4, Math.max(2.5, width / 5))}
            fill="var(--card)"
            stroke={dotStroke}
            strokeWidth={2}
          />
        </g>
      ) : null}
    </g>
  );
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
  mode: MetricMode;
}

function RevenueTooltip({ active, payload, mode }: CustomTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0]?.payload;
  if (!item) {
    return null;
  }

  return (
    <div className="rounded-xl border border-border/80 bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-md">
      <p className="font-semibold text-foreground">{item.displayLabel}</p>
      <div className="mt-1.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">
            {adminCopy.dashboard.charts.salesSeries}
          </span>
          <span
            className={cn(
              "tabular-nums",
              mode === "sales" ? "font-semibold text-foreground" : "font-medium",
            )}
          >
            {formatPaiseToCurrency(item.salesPaise)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-muted-foreground">
            {adminCopy.dashboard.charts.enquiriesSeries}
          </span>
          <span
            className={cn(
              "tabular-nums",
              mode === "enquiries"
                ? "font-semibold text-foreground"
                : "font-medium",
            )}
          >
            {formatNumber(item.enquiries)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function RevenueTrendChart({ dataByRange }: RevenueTrendChartProps) {
  const [range, setRange] = useState<TrendRange>("year");
  const [mode, setMode] = useState<MetricMode>("sales");
  const [anchorIso, setAnchorIso] = useState<string>(DEFAULT_ANCHOR_ISO);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [liveResult, setLiveResult] = useState<{
    key: string;
    points: RevenueTrendPoint[];
    error: string | null;
  } | null>(null);

  const anchorDate = useMemo(() => parseLocalIsoDate(anchorIso), [anchorIso]);
  const selectedYear = anchorDate.getFullYear();
  const selectedMonth = anchorDate.getMonth();
  const selectedDay = anchorDate.getDate();

  const weeksInMonth = useMemo(
    () => getWeeksInMonth(selectedYear, selectedMonth),
    [selectedYear, selectedMonth],
  );
  const activeWeekStartIso = formatIsoDateLocal(getStartOfWeek(anchorDate));
  const matchedWeekIndex = weeksInMonth.findIndex(
    (week) => formatIsoDateLocal(week.start) === activeWeekStartIso,
  );
  const currentWeekIndex =
    matchedWeekIndex >= 0 ? matchedWeekIndex : Math.max(0, weeksInMonth.length - 1);

  const isDefaultAnchor = anchorIso === DEFAULT_ANCHOR_ISO;
  const requestKey = `${range}:${anchorIso}`;

  useEffect(() => {
    if (isDefaultAnchor) {
      return;
    }

    const controller = new AbortController();
    const url = `${apiRoutes.admin.dashboardTrend}?range=${encodeURIComponent(range)}&anchorDate=${encodeURIComponent(anchorIso)}`;

    fetch(url, { signal: controller.signal, cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`Failed to load trend (${res.status})`);
        }
        return (await res.json()) as RevenueTrendPoint[];
      })
      .then((points) => {
        setLiveResult({ key: requestKey, points, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setLiveResult({
          key: requestKey,
          points: [],
          error: "Unable to load trend data for this period.",
        });
      });

    return () => controller.abort();
  }, [range, anchorIso, isDefaultAnchor, requestKey]);

  const currentResult = !isDefaultAnchor && liveResult?.key === requestKey ? liveResult : null;
  const isLoading = !isDefaultAnchor && currentResult === null;
  const fetchError = currentResult?.error ?? null;
  const data = useMemo(
    () =>
      formatTrendPoints(
        range,
        isDefaultAnchor ? (dataByRange[range] ?? []) : (currentResult?.points ?? []),
      ),
    [range, isDefaultAnchor, dataByRange, currentResult],
  );

  const getRawValue = (point: RevenueTrendPoint) =>
    mode === "sales" ? point.salesPaise : point.enquiries;

  const formatValue = (value: number) =>
    mode === "sales"
      ? formatCompactPaiseToCurrency(value)
      : `${formatNumber(value)}`;

  const totalValue = data.reduce((sum, point) => sum + getRawValue(point), 0);
  const maxValue = Math.max(...data.map(getRawValue), 1);

  const chartData: ChartDatum[] = data.map((point) => {
    const isMonthView = range === "month";
    const isYearView = range === "year";
    const isDayView = range === "day";
    const fullDate = isYearView
      ? `${point.label ?? formatShortDate(point.date)} ${selectedYear}`
      : isDayView
        ? `${formatShortDate(anchorIso)} · ${point.label ?? ""}`
        : formatShortDate(point.date);
    const axisLabel =
      point.label ?? (isMonthView ? `${new Date(point.date).getDate()}` : fullDate);
    const value = getRawValue(point);

    return {
      ...point,
      displayLabel: fullDate,
      axisLabel,
      value,
      displayValue: formatValue(value),
      isPeak: value === maxValue,
    };
  });

  const peakItem = chartData.find((item) => item.isPeak);
  const defaultActiveIndex = Math.max(
    0,
    chartData.findIndex((item) => item.isPeak),
  );
  const activeIndex = hoveredIndex ?? defaultActiveIndex;

  const { niceMax, ticks: yTicks } = computeNiceScale(maxValue);

  const shiftPeriod = (direction: -1 | 1) => {
    const next = new Date(anchorDate);
    if (range === "day") {
      next.setDate(next.getDate() + direction);
    } else if (range === "week") {
      next.setDate(next.getDate() + direction * 7);
    } else if (range === "month") {
      next.setDate(1);
      next.setMonth(next.getMonth() + direction);
    } else {
      next.setFullYear(next.getFullYear() + direction);
    }
    const clampedYear = Math.min(MAX_YEAR, Math.max(MIN_YEAR, next.getFullYear()));
    next.setFullYear(clampedYear);
    setAnchorIso(formatIsoDateLocal(next));
    setHoveredIndex(null);
  };

  const handleYearChange = (year: number) => {
    const maxDay = new Date(year, selectedMonth + 1, 0).getDate();
    setAnchorIso(
      formatIsoDateLocal(new Date(year, selectedMonth, Math.min(selectedDay, maxDay))),
    );
    setHoveredIndex(null);
  };

  const handleMonthChange = (monthIndex: number) => {
    const maxDay = new Date(selectedYear, monthIndex + 1, 0).getDate();
    setAnchorIso(
      formatIsoDateLocal(
        new Date(selectedYear, monthIndex, Math.min(selectedDay, maxDay)),
      ),
    );
    setHoveredIndex(null);
  };

  const handleWeekChange = (weekIdx: number) => {
    const week = weeksInMonth[weekIdx];
    if (!week) {
      return;
    }
    setAnchorIso(formatIsoDateLocal(week.start));
    setHoveredIndex(null);
  };

  const periodCountLabel =
    range === "day"
      ? adminCopy.dashboard.charts.hoursStatLabel
      : range === "year"
        ? adminCopy.dashboard.charts.monthsStatLabel
        : adminCopy.dashboard.charts.daysStatLabel;

  const peakStatLabel =
    range === "day"
      ? adminCopy.dashboard.charts.peakHourStatLabel
      : range === "year"
        ? adminCopy.dashboard.charts.peakMonthStatLabel
        : adminCopy.dashboard.charts.peakStatLabel;

  const seriesLabel =
    mode === "sales"
      ? adminCopy.dashboard.charts.salesSeries
      : adminCopy.dashboard.charts.enquiriesSeries;

  const isDefaultDate = anchorIso === DEFAULT_ANCHOR_ISO;
  const activeWeek = getStartOfWeek(anchorDate);
  const weekEnd = new Date(
    activeWeek.getFullYear(),
    activeWeek.getMonth(),
    activeWeek.getDate() + 6,
  );
  const weekTitle = `${formatShortDate(formatIsoDateLocal(activeWeek))} – ${formatShortDate(formatIsoDateLocal(weekEnd))}`;

  return (
    <Card className="w-full rounded-2xl border-border/60 bg-card shadow-xs">
      <CardContent className="flex flex-col gap-4 px-5 py-0">
        {/* Row 1: Title + Range & Metric toggles */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold">
              {adminCopy.dashboard.charts.revenueTitle}
            </CardTitle>
            <CardDescription>
              {range === "week"
                ? weekTitle
                : adminCopy.dashboard.charts.revenueDescription}
            </CardDescription>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <div
              className="inline-flex w-fit items-center rounded-full border border-border/70 bg-muted/50 p-0.5 text-xs"
              role="tablist"
              aria-label={adminCopy.dashboard.charts.rangeFilterLabel}
            >
              {RANGE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={range === option.id}
                  onClick={() => {
                    setRange(option.id);
                    setHoveredIndex(null);
                  }}
                  className={cn(
                    "rounded-full px-3 py-1.5 font-medium transition-colors",
                    range === option.id
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div
              className="inline-flex w-fit items-center rounded-full border border-border/70 bg-muted/50 p-0.5 text-xs"
              role="tablist"
              aria-label={adminCopy.dashboard.charts.revenueTitle}
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "sales"}
                onClick={() => {
                  setMode("sales");
                  setHoveredIndex(null);
                }}
                className={cn(
                  "rounded-full px-3.5 py-1.5 font-medium transition-colors",
                  mode === "sales"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {adminCopy.dashboard.charts.salesSeries}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "enquiries"}
                onClick={() => {
                  setMode("enquiries");
                  setHoveredIndex(null);
                }}
                className={cn(
                  "rounded-full px-3.5 py-1.5 font-medium transition-colors",
                  mode === "enquiries"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {adminCopy.dashboard.charts.enquiriesSeries}
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Exact period picker (Year / Month / Week / Day) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/25 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => shiftPeriod(-1)}
              className={ICON_BTN_CLASS}
              aria-label={adminCopy.dashboard.charts.prevPeriodLabel}
            >
              <HiOutlineChevronLeft className="size-3.5" />
            </button>

            {range === "day" ? (
              <TrendDatePicker
                value={anchorIso}
                defaultIsoDate={DEFAULT_ANCHOR_ISO}
                ariaLabel={adminCopy.dashboard.charts.selectDateLabel}
                todayLabel={adminCopy.dashboard.charts.todayLabel}
                onChange={(iso) => {
                  setAnchorIso(iso);
                  setHoveredIndex(null);
                }}
              />
            ) : null}

            {range === "week" ? (
              <PeriodDropdown
                value={currentWeekIndex}
                options={weeksInMonth.map((week) => ({
                  value: week.index,
                  label: week.label,
                }))}
                onChange={handleWeekChange}
                ariaLabel={adminCopy.dashboard.charts.rangeWeek}
                contentClassName="min-w-[190px]"
              />
            ) : null}

            {range === "month" || range === "week" ? (
              <PeriodDropdown
                value={selectedMonth}
                options={MONTH_OPTIONS.map((month) => ({
                  value: month.value,
                  label: month.label,
                }))}
                onChange={handleMonthChange}
                ariaLabel={adminCopy.dashboard.charts.selectMonthLabel}
                contentClassName="min-w-[140px]"
              />
            ) : null}

            {range === "year" || range === "month" || range === "week" ? (
              <PeriodDropdown
                value={selectedYear}
                options={AVAILABLE_YEARS.map((year) => ({
                  value: year,
                  label: String(year),
                }))}
                onChange={handleYearChange}
                ariaLabel={adminCopy.dashboard.charts.selectYearLabel}
                contentClassName="min-w-[100px]"
              />
            ) : null}

            <button
              type="button"
              onClick={() => shiftPeriod(1)}
              className={ICON_BTN_CLASS}
              aria-label={adminCopy.dashboard.charts.nextPeriodLabel}
            >
              <HiOutlineChevronRight className="size-3.5" />
            </button>

            {!isDefaultDate ? (
              <button
                type="button"
                onClick={() => {
                  setAnchorIso(DEFAULT_ANCHOR_ISO);
                  setHoveredIndex(null);
                }}
                className="h-8 rounded-full px-3 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
              >
                {adminCopy.dashboard.charts.todayLabel}
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-chart-peak" />
              {adminCopy.dashboard.charts.peakLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-chart-1" />
              {seriesLabel}
            </span>
          </div>
        </div>

        {/* Row 3: Summary KPI strip */}
        <div className="flex flex-wrap items-center gap-5 px-0.5 text-xs">
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">
              {adminCopy.dashboard.charts.totalStatLabel}
            </span>
            <span className="text-sm font-bold tabular-nums text-foreground">
              {mode === "sales"
                ? formatPaiseToCurrency(totalValue)
                : formatNumber(totalValue)}
            </span>
          </div>
          <div className="h-7 w-px bg-border/70" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">{periodCountLabel}</span>
            <span className="text-sm font-bold tabular-nums text-foreground">
              {formatNumber(data.length)}
            </span>
          </div>
          <div className="h-7 w-px bg-border/70" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <span className="text-muted-foreground">{peakStatLabel}</span>
            <span className="text-sm font-bold tabular-nums text-foreground">
              {peakItem
                ? `${peakItem.displayValue} · ${peakItem.displayLabel}`
                : "—"}
            </span>
          </div>
        </div>

        {/* Bar chart */}
        {fetchError ? (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
          >
            {fetchError}
          </div>
        ) : null}
        <div
          className={cn(
            "h-72 w-full min-w-0 transition-opacity duration-150 [&_svg]:outline-none",
            isLoading ? "opacity-55" : "opacity-100",
          )}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              accessibilityLayer={false}
              margin={{ top: 38, right: 16, left: 0, bottom: 4 }}
              barCategoryGap={range === "month" ? "20%" : "24%"}
              onMouseMove={(state) => {
                if (typeof state.activeTooltipIndex === "number") {
                  setHoveredIndex(state.activeTooltipIndex);
                }
              }}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <defs>
                <pattern
                  id="barTrackHatch"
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
                    strokeWidth="2"
                    strokeOpacity="0.2"
                  />
                </pattern>
                <pattern
                  id="barInnerSheen"
                  width="10"
                  height="10"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="10"
                    stroke="var(--primary-foreground)"
                    strokeWidth="2.4"
                    strokeOpacity="0.14"
                  />
                </pattern>
                <linearGradient
                  id="barVioletGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={1} />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.72}
                  />
                </linearGradient>
                <linearGradient
                  id="barPeakGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--chart-peak)"
                    stopOpacity={1}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-peak)"
                    stopOpacity={0.76}
                  />
                </linearGradient>
                <linearGradient
                  id="barHoverGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={1} />
                  <stop
                    offset="100%"
                    stopColor="var(--chart-2)"
                    stopOpacity={0.76}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 4"
                vertical={false}
                strokeOpacity={0.7}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={mode === "sales" ? 52 : 30}
                domain={[0, niceMax]}
                ticks={yTicks}
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 11,
                  fontWeight: 500,
                }}
                tickFormatter={(value: number) =>
                  mode === "sales"
                    ? formatCompactPaiseToCurrency(value)
                    : `${Math.round(value)}`
                }
              />
              <XAxis
                dataKey="axisLabel"
                axisLine={false}
                tickLine={false}
                interval={range === "month" ? 1 : "preserveStartEnd"}
                minTickGap={range === "month" ? 2 : 6}
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 11,
                  fontWeight: 500,
                }}
                tickMargin={10}
              />
              <Tooltip
                cursor={{ fill: "transparent" }}
                content={<RevenueTooltip mode={mode} />}
              />
              <Bar
                dataKey="value"
                maxBarSize={range === "month" ? 22 : 38}
                background={{ fill: "transparent" }}
                isAnimationActive={false}
                shape={(props) => (
                  <CapsuleBar {...props} activeIndex={activeIndex} />
                )}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

import { HiCheck, HiOutlineClock } from "react-icons/hi2";

import { Card, CardContent } from "@/components/ui/card";
import { adminCopy } from "@/content/en/admin";
import type {
  DashboardKpiMetric,
  DashboardOrderPaymentSummary,
} from "@/features/dashboard/types";
import { formatNumber, formatPaiseToCurrency } from "@/lib/format";

interface OrdersSnapshotCardProps {
  kpis: DashboardKpiMetric[];
  paymentSummary: DashboardOrderPaymentSummary;
}

const SVG_WIDTH = 240;
const SVG_HEIGHT = 128;
const CX = SVG_WIDTH / 2;
const CY = 114;
const INNER_R = 74;
const OUTER_R = 100;
const TICK_COUNT = 22;

export function OrdersSnapshotCard({
  kpis,
  paymentSummary,
}: OrdersSnapshotCardProps) {
  const copy = adminCopy.dashboard.sections.paymentCollection;
  const totalSales = kpis.find((item) => item.id === "totalSales")?.value ?? 0;
  const paidOrders = paymentSummary.paidOrders;
  const pendingPayments = paymentSummary.pendingOrders;
  const totalOrders = paidOrders + pendingPayments;
  const paidPercent =
    totalOrders > 0 ? Math.round((paidOrders / totalOrders) * 100) : 0;
  const pendingPercent = totalOrders > 0 ? 100 - paidPercent : 0;

  const tickCount = TICK_COUNT;
  const paidTickCount =
    totalOrders > 0 ? Math.round((paidOrders / totalOrders) * tickCount) : 0;

  const ticks = Array.from({ length: tickCount }, (_, index) => {
    const progress = tickCount > 1 ? index / (tickCount - 1) : 0;
    const angle = Math.PI - progress * Math.PI;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const isPaid = index < paidTickCount;

    return {
      key: index,
      x1: CX + INNER_R * cos,
      y1: CY - INNER_R * sin,
      x2: CX + OUTER_R * cos,
      y2: CY - OUTER_R * sin,
      isPaid,
    };
  });

  return (
    <Card className="overflow-hidden rounded-2xl border-border/60 bg-card text-card-foreground shadow-xs">
      <CardContent className="flex flex-col gap-3.5 px-5 py-0">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-foreground">{copy.title}</p>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground">
            {formatNumber(totalOrders)} {copy.ordersSuffix}
          </span>
        </div>

        {/* Clean radial tick-arc gauge */}
        <div
          className="relative mx-auto flex w-full max-w-[236px] items-center justify-center"
          role="img"
          aria-label={`${paidPercent}% of orders paid`}
        >
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="w-full overflow-visible"
          >
            {ticks.map((tick) => (
              <line
                key={tick.key}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={tick.isPaid ? "var(--chart-1)" : "var(--border)"}
                strokeWidth={6}
                strokeLinecap="round"
              />
            ))}
          </svg>

          <div className="pointer-events-none absolute inset-x-0 bottom-2 flex flex-col items-center text-center">
            <span className="text-4xl font-bold leading-none tracking-tight tabular-nums text-foreground">
              {paidPercent}%
            </span>
            <span className="mt-1.5 text-[11px] font-medium text-muted-foreground">
              {copy.paidRateLabel}
            </span>
          </div>
        </div>

        {/* Highlighted verified revenue box */}
        <div className="flex flex-col items-center rounded-2xl border border-border/60 bg-muted/35 px-4 py-3.5 text-center">
          <p className="text-2xl font-bold leading-tight tracking-tight tabular-nums text-foreground">
            {formatPaiseToCurrency(totalSales)}
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {formatNumber(paidOrders)} {adminCopy.dashboard.sections.pagination.of}{" "}
            {formatNumber(totalOrders)} {copy.verifiedSuffix}
          </p>
        </div>

        {/* Split capsule bar */}
        <div
          className="flex h-2 w-full items-center gap-1.5"
          role="img"
          aria-label={`${paidPercent}% paid, ${pendingPercent}% pending`}
        >
          <div
            className="h-full rounded-full bg-chart-1 transition-all duration-300"
            style={{ width: `${Math.max(4, paidPercent)}%` }}
          />
          <div
            className="h-full rounded-full bg-border transition-all duration-300"
            style={{ width: `${Math.max(4, pendingPercent)}%` }}
          />
        </div>

        {/* Paid & Pending icon rows */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <HiCheck className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight text-foreground">
                  {copy.paidTitle}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {copy.paidSubtitle}
                </p>
              </div>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-lg font-bold leading-tight text-foreground">
                {formatNumber(paidOrders)}
              </p>
              <p className="text-[11px] font-medium text-primary">
                {paidPercent}%
              </p>
            </div>
          </div>

          <div className="h-px bg-border/60" aria-hidden="true" />

          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <HiOutlineClock className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight text-foreground">
                  {copy.pendingTitle}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {copy.pendingSubtitle}
                </p>
              </div>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-lg font-bold leading-tight text-foreground">
                {formatNumber(pendingPayments)}
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                {pendingPercent}%
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

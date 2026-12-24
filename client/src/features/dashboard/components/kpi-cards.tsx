import type { IconType } from "react-icons";
import {
  HiOutlineArrowTrendingDown,
  HiOutlineArrowTrendingUp,
  HiOutlineArrowUpRight,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClock,
  HiOutlineCurrencyRupee,
  HiOutlineExclamationTriangle,
  HiOutlineShoppingCart,
} from "react-icons/hi2";

import { Card, CardContent } from "@/components/ui/card";
import { statusToneClasses } from "@/config/admin";
import { adminCopy } from "@/content/en/admin";
import { HatchedRingAccent } from "@/features/dashboard/components/hatched-ring-accent";
import type {
  DashboardKpiMetric,
  EnquiryStatusSlice,
} from "@/features/dashboard/types";
import {
  formatNumber,
  formatPaiseToCurrency,
  formatPercentChange,
} from "@/lib/format";
import { cn } from "@/lib/utils";

const KPI_ICONS: Record<DashboardKpiMetric["id"], IconType> = {
  newEnquiries: HiOutlineChatBubbleLeftRight,
  totalOrders: HiOutlineShoppingCart,
  totalSales: HiOutlineCurrencyRupee,
  pendingPayments: HiOutlineClock,
  lowStock: HiOutlineExclamationTriangle,
};

interface KpiCardsProps {
  kpis: DashboardKpiMetric[];
  enquiryBreakdown: EnquiryStatusSlice[];
}

export function KpiCards({ kpis, enquiryBreakdown }: KpiCardsProps) {
  const visibleKpis = kpis.filter((item) => item.id !== "lowStock");
  const totalEnquiries = enquiryBreakdown.reduce(
    (sum, slice) => sum + slice.count,
    0,
  );
  const totalOrders =
    visibleKpis.find((item) => item.id === "totalOrders")?.value ?? 0;
  const pendingPayments =
    visibleKpis.find((item) => item.id === "pendingPayments")?.value ?? 0;
  const paidOrders = Math.max(0, totalOrders - pendingPayments);
  const paidOrdersPercent =
    totalOrders > 0 ? Math.round((paidOrders / totalOrders) * 100) : 0;

  const getLineMeta = (
    kpi: DashboardKpiMetric,
  ): { percent: number; tooltip: string } | null => {
    if (kpi.id === "newEnquiries" && totalEnquiries > 0) {
      const percent = Math.min(
        100,
        Math.round((kpi.value / totalEnquiries) * 100),
      );
      return {
        percent,
        tooltip: `${kpi.value} of ${totalEnquiries} enquiries (${percent}%)`,
      };
    }
    if (kpi.id === "totalOrders" && totalOrders > 0) {
      return {
        percent: paidOrdersPercent,
        tooltip: `${paidOrders} of ${totalOrders} orders cleared (${paidOrdersPercent}%)`,
      };
    }
    if (kpi.id === "totalSales" && totalOrders > 0) {
      return {
        percent: paidOrdersPercent,
        tooltip: `${paidOrdersPercent}% of orders verified paid`,
      };
    }
    if (kpi.id === "pendingPayments" && totalOrders > 0) {
      const percent = Math.min(
        100,
        Math.round((kpi.value / totalOrders) * 100),
      );
      return {
        percent,
        tooltip: `${kpi.value} of ${totalOrders} orders pending (${percent}%)`,
      };
    }
    return null;
  };

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {visibleKpis.map((kpi, index) => {
        const Icon = KPI_ICONS[kpi.id];
        const copy = adminCopy.dashboard.kpis[kpi.id];
        const isHero = index === 0;
        const formattedValue =
          kpi.format === "currency"
            ? formatPaiseToCurrency(kpi.value)
            : formatNumber(kpi.value);

        const tone =
          kpi.id === "pendingPayments" || kpi.id === "lowStock"
            ? kpi.deltaPercent > 0
              ? "danger"
              : kpi.deltaPercent < 0
                ? "success"
                : "neutral"
            : kpi.deltaPercent > 0
              ? "success"
              : kpi.deltaPercent < 0
                ? "danger"
                : "neutral";

        const lineMeta = getLineMeta(kpi);

        return (
          <Card
            key={kpi.id}
            className={cn(
              "relative overflow-hidden rounded-2xl py-3.5 shadow-xs transition-all duration-200",
              isHero
                ? "border-transparent bg-sidebar text-sidebar-foreground shadow-sm"
                : "border-border/60 bg-card hover:border-primary/40 hover:shadow-sm",
            )}
          >
            {isHero ? <HatchedRingAccent /> : null}

            <CardContent className="relative flex flex-col gap-2.5 px-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full",
                      isHero
                        ? "bg-sidebar-foreground/15 text-sidebar-foreground"
                        : "bg-primary/10 text-primary",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <p
                    className={cn(
                      "truncate text-sm font-medium",
                      isHero
                        ? "text-sidebar-foreground/85"
                        : "text-muted-foreground",
                    )}
                  >
                    {copy.label}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border",
                    isHero
                      ? "border-sidebar-foreground/20 bg-sidebar-primary text-sidebar-primary-foreground"
                      : "border-border/80 bg-background text-muted-foreground",
                  )}
                >
                  <HiOutlineArrowUpRight className="size-3.5" />
                </span>
              </div>

              <p
                className={cn(
                  "text-3xl font-bold leading-tight tracking-tight tabular-nums",
                  isHero
                    ? "text-sidebar-foreground"
                    : "text-card-foreground",
                )}
              >
                {formattedValue}
              </p>

              <div className="flex items-center gap-2 text-xs">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium",
                    isHero
                      ? "bg-sidebar-foreground/15 text-sidebar-foreground"
                      : statusToneClasses[tone],
                  )}
                >
                  {kpi.deltaPercent > 0 ? (
                    <HiOutlineArrowTrendingUp className="size-3" />
                  ) : kpi.deltaPercent < 0 ? (
                    <HiOutlineArrowTrendingDown className="size-3" />
                  ) : null}
                  {formatPercentChange(kpi.deltaPercent)}
                </span>
                <span
                  className={cn(
                    "truncate",
                    isHero
                      ? "text-sidebar-foreground/70"
                      : "text-muted-foreground",
                  )}
                >
                  {copy.helper}
                </span>
              </div>

              {lineMeta ? (
                <div
                  title={lineMeta.tooltip}
                  aria-label={lineMeta.tooltip}
                  className={cn(
                    "mt-0.5 h-1.5 w-full overflow-hidden rounded-full",
                    isHero ? "bg-sidebar-foreground/15" : "bg-muted/80",
                  )}
                  style={
                    isHero
                      ? undefined
                      : {
                          backgroundImage:
                            "repeating-linear-gradient(-45deg, transparent, transparent 3px, var(--border) 3px, var(--border) 4.5px)",
                        }
                  }
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-300",
                      isHero
                        ? "bg-sidebar-primary"
                        : kpi.id === "pendingPayments"
                          ? "bg-chart-1"
                          : "bg-chart-peak",
                    )}
                    style={{ width: `${Math.max(4, lineMeta.percent)}%` }}
                  />
                </div>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}

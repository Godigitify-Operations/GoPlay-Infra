import type { IconType } from "react-icons";
import {
  HiOutlineArrowTrendingDown,
  HiOutlineArrowTrendingUp,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClock,
  HiOutlineCurrencyRupee,
  HiOutlineExclamationTriangle,
  HiOutlineShoppingCart,
} from "react-icons/hi2";

import { Card, CardContent } from "@/components/ui/card";
import { statusToneClasses } from "@/config/admin";
import { adminCopy } from "@/content/en/admin";
import type { DashboardKpiMetric } from "@/features/dashboard/types";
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
}

export function KpiCards({ kpis }: KpiCardsProps) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {kpis.map((kpi, index) => {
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

        return (
          <Card
            key={kpi.id}
            className={cn(
              "gap-3 rounded-lg py-4 shadow-xs transition-colors",
              isHero
                ? "border-transparent bg-sidebar text-sidebar-foreground shadow-sm"
                : "border-border/60 bg-card hover:border-primary/40",
            )}
          >
            <CardContent className="flex flex-col gap-3 px-4">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={cn(
                    "text-sm font-medium",
                    isHero
                      ? "text-sidebar-foreground/80"
                      : "text-muted-foreground",
                  )}
                >
                  {copy.label}
                </p>
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full",
                    isHero
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  <Icon className="size-4" />
                </span>
              </div>

              <p
                className={cn(
                  "text-3xl font-bold tracking-tight tabular-nums",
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
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}

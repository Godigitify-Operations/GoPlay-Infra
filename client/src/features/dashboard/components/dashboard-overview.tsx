import Link from "next/link";
import {
  HiOutlineArrowUpRight,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCube,
  HiOutlineShoppingCart,
} from "react-icons/hi2";

import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { DashboardCalendarCard } from "@/features/dashboard/components/dashboard-calendar-card";
import { EnquiryBreakdownCard } from "@/features/dashboard/components/enquiry-breakdown-card";
import { EnquiriesPulseCard } from "@/features/dashboard/components/enquiries-pulse-card";
import { KpiCards } from "@/features/dashboard/components/kpi-cards";
import { OrdersSnapshotCard } from "@/features/dashboard/components/orders-snapshot-card";
import { RecentEnquiriesCard } from "@/features/dashboard/components/recent-enquiries-card";
import { RecentOrdersCard } from "@/features/dashboard/components/recent-orders-card";
import { RevenueTrendChart } from "@/features/dashboard/components/revenue-trend-chart";
import type { DashboardSnapshot } from "@/features/dashboard/types";

interface DashboardOverviewProps {
  data: DashboardSnapshot;
}

const SECONDARY_SHORTCUT_CLASS =
  "group inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card pl-1.5 pr-3.5 text-sm font-medium text-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25";

export function DashboardOverview({ data }: DashboardOverviewProps) {
  const quickActions = adminCopy.dashboard.sections.quickActions;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {adminCopy.dashboard.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {adminCopy.dashboard.subtitle}
          </p>
        </div>

        <nav
          aria-label={quickActions.title}
          className="flex flex-wrap items-center gap-2"
        >
          <Link
            href={routes.admin.enquiries}
            className="group inline-flex h-10 items-center gap-2 rounded-full bg-sidebar pl-1.5 pr-3.5 text-sm font-semibold text-sidebar-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:bg-sidebar-accent hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-sidebar-foreground/15 text-sidebar-foreground">
              <HiOutlineChatBubbleLeftRight className="size-3.5" />
            </span>
            <span>{quickActions.newEnquiryQueue}</span>
            {/* {newEnquiriesCount > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-chart-peak px-1.5 text-[10px] font-bold tabular-nums text-white">
                {newEnquiriesCount}
              </span>
            ) : null} */}
          </Link>

          <Link
            href={routes.admin.orders}
            className={SECONDARY_SHORTCUT_CLASS}
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <HiOutlineShoppingCart className="size-3.5" />
            </span>
            <span>{quickActions.manageOrders}</span>
            <HiOutlineArrowUpRight className="size-3.5 text-muted-foreground/70 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>

          <Link
            href={routes.admin.catalogueProducts}
            className={SECONDARY_SHORTCUT_CLASS}
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <HiOutlineCube className="size-3.5" />
            </span>
            <span>{quickActions.addProduct}</span>
            <HiOutlineArrowUpRight className="size-3.5 text-muted-foreground/70 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
{/*
          <Link
            href={routes.admin.settings}
            className={SECONDARY_SHORTCUT_CLASS}
          >
            <span className="flex size-6 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
              <HiOutlineCog6Tooth className="size-3.5" />
            </span>
            <span>{quickActions.siteSettings}</span>
          </Link> */}
        </nav>
      </div>

      <KpiCards kpis={data.kpis} enquiryBreakdown={data.enquiryBreakdown} />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <RevenueTrendChart dataByRange={data.trendByRange} />
          <RecentEnquiriesCard items={data.recentEnquiries} />
          <RecentOrdersCard items={data.recentOrders} />
        </div>
        <div className="flex flex-col gap-6">
          <EnquiryBreakdownCard slices={data.enquiryBreakdown} />
          <OrdersSnapshotCard kpis={data.kpis} />
          <DashboardCalendarCard events={data.calendarEvents} />
          <EnquiriesPulseCard data={data.trend} />
        </div>
      </div>
    </div>
  );
}

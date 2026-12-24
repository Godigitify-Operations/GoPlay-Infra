import Link from "next/link";
import {
  HiOutlineChatBubbleLeftRight,
  HiOutlineCog6Tooth,
  HiOutlineCube,
  HiOutlineShoppingCart,
} from "react-icons/hi2";

import { buttonVariants } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { EnquiryBreakdownCard } from "@/features/dashboard/components/enquiry-breakdown-card";
import { KpiCards } from "@/features/dashboard/components/kpi-cards";
import { LowStockCard } from "@/features/dashboard/components/low-stock-card";
import { RecentEnquiriesCard } from "@/features/dashboard/components/recent-enquiries-card";
import { RecentOrdersCard } from "@/features/dashboard/components/recent-orders-card";
import { RevenueTrendChart } from "@/features/dashboard/components/revenue-trend-chart";
import type { DashboardSnapshot } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";

interface DashboardOverviewProps {
  data: DashboardSnapshot;
}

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

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={routes.admin.enquiries}
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "rounded-full bg-sidebar px-4 text-sidebar-foreground hover:bg-sidebar-accent",
            )}
          >
            <HiOutlineChatBubbleLeftRight className="size-4" />
            <span>{quickActions.newEnquiryQueue}</span>
          </Link>
          <Link
            href={routes.admin.orders}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-full border-border/70 bg-card px-4",
            )}
          >
            <HiOutlineShoppingCart className="size-4" />
            <span>{quickActions.manageOrders}</span>
          </Link>
          <Link
            href={routes.admin.catalogueProducts}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-full border-border/70 bg-card px-4",
            )}
          >
            <HiOutlineCube className="size-4" />
            <span>{quickActions.addProduct}</span>
          </Link>
          <Link
            href={routes.admin.settings}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "rounded-full px-3",
            )}
          >
            <HiOutlineCog6Tooth className="size-4" />
            <span>{quickActions.siteSettings}</span>
          </Link>
        </div>
      </div>

      <KpiCards kpis={data.kpis} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <RevenueTrendChart data={data.trend} />
        <EnquiryBreakdownCard slices={data.enquiryBreakdown} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <RecentEnquiriesCard items={data.recentEnquiries} />
          <RecentOrdersCard items={data.recentOrders} />
        </div>
        <div className="flex flex-col gap-6">
          <LowStockCard items={data.lowStockItems} />
        </div>
      </div>
    </div>
  );
}

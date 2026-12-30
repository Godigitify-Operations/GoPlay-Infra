import "server-only";

import { adminConfig } from "@/config/admin";
import { dashboardSnapshotSchema } from "@/features/dashboard/schemas";
import type { DashboardSnapshot, TrendRange } from "@/features/dashboard/types";
import { apiFetch } from "@/server/api";
import { requireAdmin } from "@/server/session";

export interface DashboardQueryParams {
  range?: TrendRange;
  anchorDate?: string;
  month?: string;
  recentLimit?: number;
}

/**
 * Fetches the live admin dashboard snapshot from FastAPI using the verified
 * admin session. Never cached in a shared cache.
 */
export async function getDashboardSnapshot(
  params: DashboardQueryParams = {},
): Promise<DashboardSnapshot> {
  const session = await requireAdmin();

  const raw = await apiFetch<unknown>("/api/v1/admin/dashboard", {
    session,
    cache: "no-store",
    searchParams: {
      range: params.range ?? "month",
      anchorDate: params.anchorDate,
      month: params.month,
      recentLimit: params.recentLimit ?? adminConfig.recentEnquiriesLimit,
    },
  });

  const parsed = dashboardSnapshotSchema.parse(raw);

  // Normalize nullable `label` from FastAPI to optional `undefined` to match DashboardSnapshot.
  const normalizePoint = (point: (typeof parsed.trend)[number]) => ({
    date: point.date,
    ...(point.label != null ? { label: point.label } : {}),
    salesPaise: point.salesPaise,
    enquiries: point.enquiries,
  });

  return {
    kpis: parsed.kpis,
    trend: parsed.trend.map(normalizePoint),
    trendByRange: {
      day: parsed.trendByRange.day.map(normalizePoint),
      week: parsed.trendByRange.week.map(normalizePoint),
      month: parsed.trendByRange.month.map(normalizePoint),
      year: parsed.trendByRange.year.map(normalizePoint),
    },
    enquiryBreakdown: parsed.enquiryBreakdown,
    orderPaymentSummary: parsed.orderPaymentSummary,
    recentEnquiries: parsed.recentEnquiries,
    recentOrders: parsed.recentOrders,
    calendarEvents: parsed.calendarEvents,
  };
}

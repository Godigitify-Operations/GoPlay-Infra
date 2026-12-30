import type { z } from "zod";

import type {
  calendarEventSchema,
  dashboardSnapshotSchema,
  enquiryStatusSchema,
  enquiryStatusSliceSchema,
  kpiMetricSchema,
  orderPaymentSummarySchema,
  orderStatusSchema,
  recentEnquiryItemSchema,
  recentOrderItemSchema,
  revenueTrendPointSchema,
  trendRangeSchema,
} from "@/features/dashboard/schemas";

export type EnquiryStatus = z.infer<typeof enquiryStatusSchema>;
export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type DashboardKpiMetric = z.infer<typeof kpiMetricSchema>;
export type DashboardOrderPaymentSummary = z.infer<typeof orderPaymentSummarySchema>;
export type TrendRange = z.infer<typeof trendRangeSchema>;
export type EnquiryStatusSlice = z.infer<typeof enquiryStatusSliceSchema>;
export type RecentEnquiryItem = z.infer<typeof recentEnquiryItemSchema>;
export type RecentOrderItem = z.infer<typeof recentOrderItemSchema>;
export type DashboardCalendarEvent = z.infer<typeof calendarEventSchema>;
export type CalendarEventType = DashboardCalendarEvent["type"];

export type RevenueTrendPoint = Omit<z.infer<typeof revenueTrendPointSchema>, "label"> & {
  label?: string;
};

export type DashboardSnapshot = Omit<
  z.infer<typeof dashboardSnapshotSchema>,
  "trend" | "trendByRange"
> & {
  trend: RevenueTrendPoint[];
  trendByRange: Record<TrendRange, RevenueTrendPoint[]>;
};

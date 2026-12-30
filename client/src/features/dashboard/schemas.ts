import { z } from "zod";

export const enquiryStatusSchema = z.enum([
  "new",
  "contacted",
  "site_visit",
  "quoted",
  "won",
  "lost",
]);

export const orderStatusSchema = z.enum([
  "pending_payment",
  "paid",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "return_requested",
  "refunded",
]);

export const trendRangeSchema = z.enum(["day", "week", "month", "year"]);

export const kpiMetricSchema = z.object({
  id: z.enum(["newEnquiries", "totalOrders", "totalSales", "pendingPayments"]),
  value: z.number(),
  deltaPercent: z.number().nullable(),
  format: z.enum(["number", "currency"]),
});

export const orderPaymentSummarySchema = z.object({
  paidOrders: z.number(),
  pendingOrders: z.number(),
});

export const revenueTrendPointSchema = z.object({
  date: z.string(),
  label: z.string().nullable().optional(),
  salesPaise: z.number(),
  enquiries: z.number(),
});

export const enquiryStatusSliceSchema = z.object({
  status: enquiryStatusSchema,
  count: z.number(),
});

export const recentEnquiryItemSchema = z.object({
  id: z.string(),
  enquiryNo: z.string(),
  contactName: z.string(),
  location: z.string(),
  sport: z.string(),
  status: enquiryStatusSchema,
  createdAt: z.string(),
});

export const recentOrderItemSchema = z.object({
  id: z.string(),
  orderNo: z.string(),
  customerName: z.string(),
  totalPaise: z.number(),
  status: orderStatusSchema,
  createdAt: z.string(),
});

export const calendarEventSchema = z.object({
  id: z.string(),
  date: z.string(),
  time: z.string(),
  title: z.string(),
  location: z.string(),
  type: z.enum(["site_visit", "follow_up", "delivery"]),
});

export const dashboardSnapshotSchema = z.object({
  kpis: z.array(kpiMetricSchema),
  trend: z.array(revenueTrendPointSchema),
  trendByRange: z.object({
    day: z.array(revenueTrendPointSchema),
    week: z.array(revenueTrendPointSchema),
    month: z.array(revenueTrendPointSchema),
    year: z.array(revenueTrendPointSchema),
  }),
  enquiryBreakdown: z.array(enquiryStatusSliceSchema),
  orderPaymentSummary: orderPaymentSummarySchema,
  recentEnquiries: z.array(recentEnquiryItemSchema),
  recentOrders: z.array(recentOrderItemSchema),
  calendarEvents: z.array(calendarEventSchema),
});

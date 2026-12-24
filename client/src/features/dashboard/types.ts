export type EnquiryStatus =
  | "new"
  | "contacted"
  | "site_visit"
  | "quoted"
  | "won"
  | "lost";

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "return_requested"
  | "refunded";

export interface DashboardKpiMetric {
  id:
    | "newEnquiries"
    | "totalOrders"
    | "totalSales"
    | "pendingPayments"
    | "lowStock";
  value: number;
  deltaPercent: number;
  format: "number" | "currency";
}

export type TrendRange = "day" | "week" | "month" | "year";

export interface RevenueTrendPoint {
  date: string;
  label?: string;
  salesPaise: number;
  enquiries: number;
}

export interface EnquiryStatusSlice {
  status: EnquiryStatus;
  count: number;
}

export interface RecentEnquiryItem {
  id: string;
  enquiryNo: string;
  contactName: string;
  location: string;
  sport: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface RecentOrderItem {
  id: string;
  orderNo: string;
  customerName: string;
  totalPaise: number;
  status: OrderStatus;
  createdAt: string;
}

export interface LowStockItem {
  id: string;
  sku: string;
  productName: string;
  variantLabel: string;
  stock: number;
  threshold: number;
}

export type CalendarEventType = "site_visit" | "follow_up" | "delivery";

export interface DashboardCalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  time: string;
  title: string;
  location: string;
  type: CalendarEventType;
}

export interface DashboardSnapshot {
  kpis: DashboardKpiMetric[];
  trend: RevenueTrendPoint[];
  trendByRange: Record<TrendRange, RevenueTrendPoint[]>;
  enquiryBreakdown: EnquiryStatusSlice[];
  recentEnquiries: RecentEnquiryItem[];
  recentOrders: RecentOrderItem[];
  lowStockItems: LowStockItem[];
  calendarEvents: DashboardCalendarEvent[];
}

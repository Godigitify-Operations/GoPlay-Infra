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

export interface RevenueTrendPoint {
  date: string;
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

export interface DashboardSnapshot {
  kpis: DashboardKpiMetric[];
  trend: RevenueTrendPoint[];
  enquiryBreakdown: EnquiryStatusSlice[];
  recentEnquiries: RecentEnquiryItem[];
  recentOrders: RecentOrderItem[];
  lowStockItems: LowStockItem[];
}

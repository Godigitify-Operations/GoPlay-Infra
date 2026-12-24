import "server-only";

import { adminConfig } from "@/config/admin";
import type {
  DashboardSnapshot,
  RecentEnquiryItem,
  RecentOrderItem,
} from "@/features/dashboard/types";

/**
 * Returns the admin dashboard snapshot.
 *
 * Replace the body of this function with the signed FastAPI call:
 *   GET /api/v1/admin/dashboard
 * once the backend admin endpoints are ready.
 */
export async function getDashboardSnapshot(): Promise<DashboardSnapshot> {
  const recentEnquiries: RecentEnquiryItem[] = [
    {
      id: "enq-1042",
      enquiryNo: "GP-ENQ-1042",
      contactName: "Greenfield Public School",
      location: "Pune",
      sport: "Multi-sport turf",
      status: "new",
      createdAt: "2026-12-23T11:20:00Z",
    },
    {
      id: "enq-1041",
      enquiryNo: "GP-ENQ-1041",
      contactName: "Arjun Kulkarni",
      location: "Nashik",
      sport: "Box cricket arena",
      status: "contacted",
      createdAt: "2026-12-23T08:45:00Z",
    },
    {
      id: "enq-1040",
      enquiryNo: "GP-ENQ-1040",
      contactName: "Lotus Residency Society",
      location: "Bengaluru",
      sport: "Kids play area",
      status: "site_visit",
      createdAt: "2026-12-22T14:10:00Z",
    },
    {
      id: "enq-1039",
      enquiryNo: "GP-ENQ-1039",
      contactName: "Apex Sports Academy",
      location: "Mumbai",
      sport: "Acrylic basketball court",
      status: "quoted",
      createdAt: "2026-12-22T09:30:00Z",
    },
    {
      id: "enq-1038",
      enquiryNo: "GP-ENQ-1038",
      contactName: "St. Xavier High School",
      location: "Ahmedabad",
      sport: "EPDM running track",
      status: "won",
      createdAt: "2026-12-21T16:05:00Z",
    },
  ];

  const recentOrders: RecentOrderItem[] = [
    {
      id: "ord-2081",
      orderNo: "GP-ORD-2081",
      customerName: "Rohan Deshmukh",
      totalPaise: 1450000,
      status: "paid",
      createdAt: "2026-12-23T12:00:00Z",
    },
    {
      id: "ord-2080",
      orderNo: "GP-ORD-2080",
      customerName: "Meera Nair",
      totalPaise: 820000,
      status: "packed",
      createdAt: "2026-12-23T09:15:00Z",
    },
    {
      id: "ord-2079",
      orderNo: "GP-ORD-2079",
      customerName: "Vikram Patel",
      totalPaise: 2190000,
      status: "pending_payment",
      createdAt: "2026-12-22T18:40:00Z",
    },
    {
      id: "ord-2078",
      orderNo: "GP-ORD-2078",
      customerName: "Sunita Rao",
      totalPaise: 640000,
      status: "shipped",
      createdAt: "2026-12-22T11:25:00Z",
    },
    {
      id: "ord-2077",
      orderNo: "GP-ORD-2077",
      customerName: "Karan Mehta",
      totalPaise: 1125000,
      status: "delivered",
      createdAt: "2026-12-21T15:50:00Z",
    },
  ];

  return {
    kpis: [
      { id: "newEnquiries", value: 18, deltaPercent: 14, format: "number" },
      { id: "totalOrders", value: 42, deltaPercent: 9, format: "number" },
      {
        id: "totalSales",
        value: 48650000,
        deltaPercent: 21,
        format: "currency",
      },
      { id: "pendingPayments", value: 3, deltaPercent: -25, format: "number" },
      { id: "lowStock", value: 5, deltaPercent: 0, format: "number" },
    ],
    trend: [
      { date: "2026-12-11", salesPaise: 2450000, enquiries: 4 },
      { date: "2026-12-12", salesPaise: 3120000, enquiries: 6 },
      { date: "2026-12-13", salesPaise: 1980000, enquiries: 3 },
      { date: "2026-12-14", salesPaise: 4210000, enquiries: 8 },
      { date: "2026-12-15", salesPaise: 3650000, enquiries: 5 },
      { date: "2026-12-16", salesPaise: 5100000, enquiries: 9 },
      { date: "2026-12-17", salesPaise: 3890000, enquiries: 7 },
      { date: "2026-12-18", salesPaise: 4620000, enquiries: 6 },
      { date: "2026-12-19", salesPaise: 2940000, enquiries: 4 },
      { date: "2026-12-20", salesPaise: 5480000, enquiries: 10 },
      { date: "2026-12-21", salesPaise: 4150000, enquiries: 7 },
      { date: "2026-12-22", salesPaise: 3320000, enquiries: 5 },
      { date: "2026-12-23", salesPaise: 3740000, enquiries: 8 },
    ].slice(-adminConfig.revenueRangeDays),
    enquiryBreakdown: [
      { status: "new", count: 18 },
      { status: "contacted", count: 14 },
      { status: "site_visit", count: 9 },
      { status: "quoted", count: 12 },
      { status: "won", count: 7 },
      { status: "lost", count: 4 },
    ],
    recentEnquiries: recentEnquiries.slice(0, adminConfig.recentEnquiriesLimit),
    recentOrders: recentOrders.slice(0, adminConfig.recentOrdersLimit),
    lowStockItems: [
      {
        id: "var-01",
        sku: "GP-NET-BB-01",
        productName: "Braided Basketball Net",
        variantLabel: "Standard · White",
        stock: 2,
        threshold: adminConfig.lowStockThreshold,
      },
      {
        id: "var-02",
        sku: "GP-CONE-9IN",
        productName: "Training Marker Cones",
        variantLabel: "Pack of 20",
        stock: 3,
        threshold: adminConfig.lowStockThreshold,
      },
      {
        id: "var-03",
        sku: "GP-GRIP-PK5",
        productName: "Racket Overgrip Set",
        variantLabel: "Assorted · 5-pack",
        stock: 4,
        threshold: adminConfig.lowStockThreshold,
      },
      {
        id: "var-04",
        sku: "GP-FLG-CRN4",
        productName: "Flexible Corner Flags",
        variantLabel: "Set of 4",
        stock: 1,
        threshold: adminConfig.lowStockThreshold,
      },
      {
        id: "var-05",
        sku: "GP-MAT-EPDM",
        productName: "Interlocking Safety Tile",
        variantLabel: "25mm · Purple",
        stock: 5,
        threshold: adminConfig.lowStockThreshold,
      },
    ].slice(0, adminConfig.lowStockLimit),
  };
}

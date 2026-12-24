import { routes } from "@/config/routes";

export const adminConfig = {
  locale: "en-IN",
  currency: "INR",
  timeZone: "Asia/Kolkata",
  lowStockThreshold: 5,
  recentEnquiriesLimit: 5,
  recentOrdersLimit: 5,
  lowStockLimit: 5,
  revenueRangeDays: 14,
  sidebarWidthPx: 256,
} as const;

export type AdminNavIconKey =
  | "layout-dashboard"
  | "message-square-text"
  | "package"
  | "wrench"
  | "folder-tree"
  | "building-2"
  | "factory"
  | "file-text"
  | "tags"
  | "shopping-bag"
  | "shopping-cart"
  | "credit-card"
  | "users"
  | "settings"
  | "images"
  | "bar-chart-3"
  | "ticket"
  | "star"
  | "history"
  | "activity";

export type AdminNavLabelKey =
  | "dashboard"
  | "enquiries"
  | "products"
  | "services"
  | "categories"
  | "projects"
  | "industries"
  | "siteContent"
  | "shopCategories"
  | "shopProducts"
  | "orders"
  | "payments"
  | "customers"
  | "settings"
  | "media"
  | "reports"
  | "coupons"
  | "reviews"
  | "activityLog"
  | "jobs";

export type AdminNavGroupKey =
  | "overview"
  | "leads"
  | "catalogue"
  | "shop"
  | "system";

export interface AdminNavItem {
  key: AdminNavLabelKey;
  href: string;
  icon: AdminNavIconKey;
  phase: "p0" | "p1";
}

export interface AdminNavGroup {
  key: AdminNavGroupKey;
  items: AdminNavItem[];
}

export const adminNavGroups: AdminNavGroup[] = [
  {
    key: "overview",
    items: [
      {
        key: "dashboard",
        href: routes.admin.dashboard,
        icon: "layout-dashboard",
        phase: "p0",
      },
    ],
  },
  {
    key: "leads",
    items: [
      {
        key: "enquiries",
        href: routes.admin.enquiries,
        icon: "message-square-text",
        phase: "p0",
      },
      {
        key: "customers",
        href: routes.admin.customers,
        icon: "users",
        phase: "p0",
      },
    ],
  },
  {
    key: "catalogue",
    items: [
      {
        key: "products",
        href: routes.admin.catalogueProducts,
        icon: "package",
        phase: "p0",
      },
      {
        key: "services",
        href: routes.admin.catalogueServices,
        icon: "wrench",
        phase: "p0",
      },
      {
        key: "categories",
        href: routes.admin.catalogueCategories,
        icon: "folder-tree",
        phase: "p0",
      },
      {
        key: "projects",
        href: routes.admin.projects,
        icon: "building-2",
        phase: "p0",
      },
      {
        key: "industries",
        href: routes.admin.industries,
        icon: "factory",
        phase: "p0",
      },
      {
        key: "siteContent",
        href: routes.admin.content,
        icon: "file-text",
        phase: "p0",
      },
    ],
  },
  {
    key: "shop",
    items: [
      {
        key: "shopCategories",
        href: routes.admin.shopCategories,
        icon: "tags",
        phase: "p0",
      },
      {
        key: "shopProducts",
        href: routes.admin.shopProducts,
        icon: "shopping-bag",
        phase: "p0",
      },
      {
        key: "orders",
        href: routes.admin.orders,
        icon: "shopping-cart",
        phase: "p0",
      },
      {
        key: "payments",
        href: routes.admin.payments,
        icon: "credit-card",
        phase: "p0",
      },
      {
        key: "coupons",
        href: routes.admin.coupons,
        icon: "ticket",
        phase: "p1",
      },
      {
        key: "reviews",
        href: routes.admin.reviews,
        icon: "star",
        phase: "p1",
      },
    ],
  },
  {
    key: "system",
    items: [
      {
        key: "media",
        href: routes.admin.media,
        icon: "images",
        phase: "p1",
      },
      {
        key: "reports",
        href: routes.admin.reports,
        icon: "bar-chart-3",
        phase: "p1",
      },
      {
        key: "activityLog",
        href: routes.admin.activity,
        icon: "history",
        phase: "p1",
      },
      {
        key: "jobs",
        href: routes.admin.jobs,
        icon: "activity",
        phase: "p1",
      },
      {
        key: "settings",
        href: routes.admin.settings,
        icon: "settings",
        phase: "p0",
      },
    ],
  },
];

export type StatusTone = "success" | "warning" | "info" | "danger" | "neutral";

export const statusToneClasses: Record<StatusTone, string> = {
  success: "bg-status-success text-status-success-foreground border-transparent",
  warning: "bg-status-warning text-status-warning-foreground border-transparent",
  info: "bg-status-info text-status-info-foreground border-transparent",
  danger: "bg-status-danger text-status-danger-foreground border-transparent",
  neutral: "bg-muted text-muted-foreground border-transparent",
};

export const enquiryStatusTones: Record<string, StatusTone> = {
  new: "info",
  contacted: "warning",
  site_visit: "info",
  quoted: "info",
  won: "success",
  lost: "danger",
};

export const orderStatusTones: Record<string, StatusTone> = {
  pending_payment: "warning",
  paid: "success",
  packed: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
  return_requested: "warning",
  refunded: "neutral",
};

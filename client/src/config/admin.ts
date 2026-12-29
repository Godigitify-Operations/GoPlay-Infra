import { routes } from "@/config/routes";

export const adminConfig = {
  locale: "en-IN",
  currency: "INR",
  timeZone: "Asia/Kolkata",
  recentEnquiriesLimit: 12,
  recentOrdersLimit: 12,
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
        key: "categories",
        href: routes.admin.catalogueCategories,
        icon: "folder-tree",
        phase: "p0",
      },
      {
        key: "services",
        href: routes.admin.catalogueServices,
        icon: "wrench",
        phase: "p0",
      },
      {
        key: "projects",
        href: routes.admin.projects,
        icon: "building-2",
        phase: "p0",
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
        phase: "p0",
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

export const productStatusTones: Record<string, StatusTone> = {
  published: "success",
  draft: "warning",
  hidden: "neutral",
};

export const categoryStatusTones: Record<string, StatusTone> = {
  published: "success",
  hidden: "neutral",
};

export const serviceStatusTones: Record<string, StatusTone> = {
  published: "success",
  draft: "warning",
  hidden: "neutral",
};

export const projectStatusTones: Record<string, StatusTone> = {
  published: "success",
  draft: "warning",
  hidden: "neutral",
};

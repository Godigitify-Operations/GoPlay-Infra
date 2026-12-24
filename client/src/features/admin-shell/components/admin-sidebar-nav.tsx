"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconType } from "react-icons";
import {
  HiOutlineBuildingOffice,
  HiOutlineBuildingOffice2,
  HiOutlineChartBar,
  HiOutlineChatBubbleLeftRight,
  HiOutlineClock,
  HiOutlineCog6Tooth,
  HiOutlineCreditCard,
  HiOutlineCube,
  HiOutlineDocumentText,
  HiOutlineExclamationTriangle,
  HiOutlineFolderOpen,
  HiOutlinePhoto,
  HiOutlineShoppingBag,
  HiOutlineShoppingCart,
  HiOutlineSquares2X2,
  HiOutlineStar,
  HiOutlineTag,
  HiOutlineTicket,
  HiOutlineUsers,
  HiOutlineWrenchScrewdriver,
} from "react-icons/hi2";

import { Badge } from "@/components/ui/badge";
import { adminNavGroups, type AdminNavIconKey } from "@/config/admin";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { cn } from "@/lib/utils";

const NAV_ICONS: Record<AdminNavIconKey, IconType> = {
  "layout-dashboard": HiOutlineSquares2X2,
  "message-square-text": HiOutlineChatBubbleLeftRight,
  package: HiOutlineCube,
  wrench: HiOutlineWrenchScrewdriver,
  "folder-tree": HiOutlineFolderOpen,
  "building-2": HiOutlineBuildingOffice2,
  factory: HiOutlineBuildingOffice,
  "file-text": HiOutlineDocumentText,
  tags: HiOutlineTag,
  "shopping-bag": HiOutlineShoppingBag,
  "shopping-cart": HiOutlineShoppingCart,
  "credit-card": HiOutlineCreditCard,
  users: HiOutlineUsers,
  settings: HiOutlineCog6Tooth,
  images: HiOutlinePhoto,
  "bar-chart-3": HiOutlineChartBar,
  ticket: HiOutlineTicket,
  star: HiOutlineStar,
  history: HiOutlineClock,
  activity: HiOutlineExclamationTriangle,
};

interface AdminSidebarNavProps {
  onNavigate?: () => void;
}

export function AdminSidebarNav({ onNavigate }: AdminSidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {adminNavGroups.map((group) => (
        <div key={group.key} className="flex flex-col gap-1">
          <p className="px-2.5 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {adminCopy.navGroups[group.key]}
          </p>
          {group.items.map((item) => {
            const Icon = NAV_ICONS[item.icon];
            const isRoot = item.href === routes.admin.dashboard;
            const isActive = isRoot
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isActive
                      ? "text-sidebar-primary"
                      : "text-muted-foreground",
                  )}
                />
                <span className="truncate">
                  {adminCopy.navItems[item.key]}
                </span>
                {item.phase === "p1" ? (
                  <Badge
                    variant="secondary"
                    className="ml-auto h-4 px-1.5 text-[10px] font-medium"
                  >
                    {adminCopy.shell.phaseBadge}
                  </Badge>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

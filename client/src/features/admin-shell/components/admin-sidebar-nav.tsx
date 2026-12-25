"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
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
  HiOutlineStar,
  HiOutlineTag,
  HiOutlineTicket,
  HiOutlineUsers,
  HiOutlineWrenchScrewdriver,
} from "react-icons/hi2";
import { LuLayoutDashboard } from "react-icons/lu";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  adminNavGroups,
  type AdminNavIconKey,
  type AdminNavItem,
} from "@/config/admin";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { cn } from "@/lib/utils";

const NAV_ICONS: Record<AdminNavIconKey, IconType> = {
  "layout-dashboard": LuLayoutDashboard,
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

interface IndicatorRect {
  x: number;
  y: number;
  width: number;
  height: number;
  ready: boolean;
}

function isItemActive(item: AdminNavItem, pathname: string): boolean {
  const isRoot = item.href === routes.admin.dashboard;
  return isRoot
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function SidebarNavItem({
  item,
  isActive,
  hasSlidingIndicator,
  registerRef,
}: {
  item: AdminNavItem;
  isActive: boolean;
  hasSlidingIndicator: boolean;
  registerRef: (key: string, el: HTMLElement | null) => void;
}) {
  const { setOpenMobile } = useSidebar();
  const Icon = NAV_ICONS[item.icon];
  const label = adminCopy.navItems[item.key];

  return (
    <SidebarMenuItem className="relative">
      {isActive && !hasSlidingIndicator ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -left-3 h-6 w-1 -translate-y-1/2 rounded-r-full bg-sidebar-primary group-data-[collapsible=icon]:left-0"
        />
      ) : null}
      <SidebarMenuButton
        ref={(el) => registerRef(item.key, el)}
        isActive={isActive}
        tooltip={label}
        className={cn(
          "relative z-10 h-9 gap-2.5 rounded-md px-2.5 text-sidebar-foreground/75 transition-[width,height,padding,gap,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground data-active:font-semibold data-active:text-sidebar-primary-foreground data-active:hover:text-sidebar-primary-foreground group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0! [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-foreground/65 data-active:[&>svg]:text-sidebar-primary-foreground",
          hasSlidingIndicator
            ? "data-active:bg-transparent data-active:hover:bg-transparent"
            : "data-active:bg-sidebar-primary data-active:hover:bg-sidebar-primary",
        )}
        render={<Link href={item.href} onClick={() => setOpenMobile(false)} />}
      >
        <Icon />
        <span className="truncate whitespace-nowrap transition-opacity duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0">
          {label}
        </span>
      </SidebarMenuButton>
      {item.phase === "p1" ? (
        <SidebarMenuBadge className="top-2 right-2 z-10 h-5 rounded-md bg-sidebar-foreground/15 px-1.5 text-[10px] font-semibold text-sidebar-foreground/90 peer-hover/menu-button:text-sidebar-foreground peer-data-active/menu-button:bg-sidebar-primary-foreground/10 peer-data-active/menu-button:text-sidebar-primary-foreground">
          {adminCopy.shell.phaseBadge}
        </SidebarMenuBadge>
      ) : null}
    </SidebarMenuItem>
  );
}

export function AdminSidebarNav() {
  const pathname = usePathname();
  const { state } = useSidebar();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [indicator, setIndicator] = useState<IndicatorRect | null>(null);

  const registerRef = useCallback((key: string, el: HTMLElement | null) => {
    if (el) {
      itemRefs.current.set(key, el);
    } else {
      itemRefs.current.delete(key);
    }
  }, []);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let activeKey: string | null = null;
    for (const group of adminNavGroups) {
      for (const item of group.items) {
        if (item.key === "settings") continue;
        if (isItemActive(item, pathname)) {
          activeKey = item.key;
          break;
        }
      }
      if (activeKey) break;
    }

    if (!activeKey) {
      setIndicator(null);
      return;
    }

    const activeEl = itemRefs.current.get(activeKey);
    if (!activeEl) {
      setIndicator(null);
      return;
    }

    const measure = () => {
      const containerRect = container.getBoundingClientRect();
      const itemRect = activeEl.getBoundingClientRect();
      const nextX = itemRect.left - containerRect.left;
      const nextY = itemRect.top - containerRect.top;

      setIndicator((prev) => ({
        x: nextX,
        y: nextY,
        width: itemRect.width,
        height: itemRect.height,
        ready: prev !== null,
      }));
    };

    measure();
    const timer = window.setTimeout(measure, 320);

    const observer = new ResizeObserver(measure);
    observer.observe(container);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [pathname, state]);

  return (
    <div ref={containerRef} className="relative">
      {indicator ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 left-0 z-0 w-1 rounded-r-full bg-sidebar-primary motion-reduce:transition-none",
              indicator.ready &&
                "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
            style={{
              height: Math.max(20, indicator.height - 12),
              transform: `translate3d(0, ${indicator.y + 6}px, 0)`,
            }}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 left-0 z-0 rounded-md bg-sidebar-primary shadow-sm motion-reduce:transition-none",
              indicator.ready &&
                "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            )}
            style={{
              width: indicator.width,
              height: indicator.height,
              transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
            }}
          />
        </>
      ) : null}

      {adminNavGroups.map((group) => {
        const items = group.items.filter((item) => item.key !== "settings");
        if (items.length === 0) return null;

        return (
          <SidebarGroup
            key={group.key}
            className="px-3 py-2 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-1"
          >
            <SidebarGroupLabel className="h-6 px-2.5 text-[11px] font-semibold tracking-wider text-sidebar-foreground/55 uppercase group-data-[collapsible=icon]:hidden">
              {adminCopy.navGroups[group.key]}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:gap-1">
                {items.map((item) => (
                  <SidebarNavItem
                    key={item.key}
                    item={item}
                    isActive={isItemActive(item, pathname)}
                    hasSlidingIndicator={indicator !== null}
                    registerRef={registerRef}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        );
      })}
    </div>
  );
}

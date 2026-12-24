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

function SidebarNavItem({
  item,
  pathname,
}: {
  item: AdminNavItem;
  pathname: string;
}) {
  const { setOpenMobile } = useSidebar();
  const Icon = NAV_ICONS[item.icon];
  const label = adminCopy.navItems[item.key];
  const isRoot = item.href === routes.admin.dashboard;
  const isActive = isRoot
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <SidebarMenuItem className="relative">
      {isActive ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -left-3 h-6 w-1 -translate-y-1/2 rounded-r-full bg-sidebar-primary transition-opacity duration-200 group-data-[collapsible=icon]:left-0"
        />
      ) : null}
      <SidebarMenuButton
        isActive={isActive}
        tooltip={label}
        className="h-9 gap-2.5 rounded-md px-2.5 text-sidebar-foreground/75 transition-[width,height,padding,gap,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground data-active:bg-sidebar-primary data-active:font-semibold data-active:text-sidebar-primary-foreground data-active:hover:bg-sidebar-primary data-active:hover:text-sidebar-primary-foreground group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0! [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-foreground/65 data-active:[&>svg]:text-sidebar-primary-foreground"
        render={<Link href={item.href} onClick={() => setOpenMobile(false)} />}
      >
        <Icon />
        <span className="truncate whitespace-nowrap transition-opacity duration-200 ease-out group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0">
          {label}
        </span>
      </SidebarMenuButton>
      {item.phase === "p1" ? (
        <SidebarMenuBadge className="top-2 right-2 h-5 rounded-md bg-sidebar-foreground/15 px-1.5 text-[10px] font-semibold text-sidebar-foreground/90 peer-hover/menu-button:text-sidebar-foreground peer-data-active/menu-button:bg-sidebar-primary-foreground/10 peer-data-active/menu-button:text-sidebar-primary-foreground">
          {adminCopy.shell.phaseBadge}
        </SidebarMenuBadge>
      ) : null}
    </SidebarMenuItem>
  );
}

export function AdminSidebarNav() {
  const pathname = usePathname();

  return (
    <>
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
                    pathname={pathname}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        );
      })}
    </>
  );
}

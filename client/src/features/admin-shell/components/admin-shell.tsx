"use client";

import Link from "next/link";
import { HiOutlineBell, HiOutlineMagnifyingGlass } from "react-icons/hi2";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { AdminSidebarNav } from "@/features/admin-shell/components/admin-sidebar-nav";

function BrandMark() {
  return (
    <Link
      href={routes.admin.dashboard}
      className="flex items-center gap-2.5 overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground shadow-xs">
        {adminCopy.brand.initials}
      </span>
      <span className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
        <span className="truncate text-sm font-semibold text-sidebar-foreground">
          {adminCopy.brand.name}
        </span>
        <span className="truncate text-xs text-sidebar-foreground/65">
          {adminCopy.brand.panelLabel}
        </span>
      </span>
    </Link>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="h-svh overflow-hidden bg-linear-to-br from-secondary via-muted to-accent md:py-4 md:pr-4 md:pl-0">
      <Sidebar variant="floating" collapsible="icon" className="font-fustat">
        <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
          <BrandMark />
        </SidebarHeader>

        <SidebarContent className="gap-1 py-2 group-data-[collapsible=icon]:overflow-y-auto">
          <AdminSidebarNav />
        </SidebarContent>

        <SidebarRail />
      </Sidebar>

      <SidebarInset className="flex h-full min-h-0 min-w-0 flex-col gap-3 overflow-hidden bg-transparent text-foreground md:ml-3">
        <header className="flex h-16 shrink-0 items-center gap-3 rounded-xl border border-border/80 bg-card px-4 shadow-xs sm:px-6">
          <SidebarTrigger aria-label={adminCopy.shell.openMenu} />

          <div className="relative hidden max-w-md flex-1 sm:block">
            <HiOutlineMagnifyingGlass className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder={adminCopy.shell.searchPlaceholder}
              className="h-10 rounded-full border-border/70 bg-card pr-14 pl-10 shadow-none focus-visible:ring-primary/30"
              aria-label={adminCopy.shell.searchPlaceholder}
            />
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 items-center rounded-md border border-border/70 bg-muted/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground md:inline-flex">
              {adminCopy.shell.searchShortcut}
            </kbd>
          </div>

          <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
            <div className="flex items-center -space-x-0.5">
              <button
                type="button"
                aria-label={adminCopy.shell.notificationsLabel}
                onClick={() =>
                  showStatusToast({
                    id: "notifications-coming-soon",
                    title: adminCopy.shell.notificationsComingSoonTitle,
                    description:
                      adminCopy.shell.notificationsComingSoonDescription,
                    icon: HiOutlineBell,
                  })
                }
                className="flex size-10 items-center justify-center rounded-full border border-transparent bg-sidebar text-sidebar-foreground shadow-xs transition-colors hover:z-20 hover:bg-sidebar-accent focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <HiOutlineBell className="size-5" />
              </button>

              <button
                type="button"
                className="relative z-10 flex h-10 items-center gap-2.5 rounded-full border border-transparent bg-sidebar pr-4 pl-1.5 text-sidebar-foreground shadow-xs transition-colors hover:z-20 hover:bg-sidebar-accent focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Avatar className="size-7 border border-sidebar-border">
                  <AvatarFallback className="bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">
                    {adminCopy.brand.initials}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-sm font-medium sm:inline">
                  {adminCopy.shell.adminRole}
                </span>
              </button>
            </div>
          </div>
        </header>

        <main className="no-scrollbar min-h-0 flex-1 overflow-y-auto rounded-xl border border-border/80 bg-background p-4 shadow-xs sm:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

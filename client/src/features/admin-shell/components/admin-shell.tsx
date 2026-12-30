"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useFormStatus } from "react-dom";
import {
  HiOutlineArrowRightOnRectangle,
  HiOutlineBell,
  HiOutlineMagnifyingGlass,
} from "react-icons/hi2";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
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
import { LogoutCardWaves } from "@/features/admin-shell/components/logout-card-waves";
import { adminLogoutAction } from "@/features/auth/actions";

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

function MetaballBridge() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 40"
      className="pointer-events-none z-0 -mx-[4px] h-10 w-4 shrink-0 fill-sidebar"
    >
      <path d="M0 10 C 6 16.5, 10 16.5, 16 10 L 16 30 C 10 23.5, 6 23.5, 0 30 Z" />
    </svg>
  );
}

function LogoutSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={adminCopy.shell.logoutAction}
      title={adminCopy.shell.logoutAction}
      className="inline-flex h-9 w-full items-center justify-center rounded-full bg-sidebar px-4 text-sm font-semibold text-sidebar-foreground shadow-sm transition-all duration-150 hover:bg-sidebar-accent hover:shadow active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-70 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:rounded-lg group-data-[collapsible=icon]:p-0"
    >
      {pending ? (
        <Spinner className="size-4" aria-label="Logging out" />
      ) : (
        <>
          <span className="truncate group-data-[collapsible=icon]:hidden">
            {adminCopy.shell.logoutAction}
          </span>
          <HiOutlineArrowRightOnRectangle className="hidden size-4 shrink-0 group-data-[collapsible=icon]:block" />
        </>
      )}
    </button>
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
          <Suspense fallback={null}>
            <AdminSidebarNav />
          </Suspense>
        </SidebarContent>

        <SidebarFooter className="p-3 group-data-[collapsible=icon]:p-2">
          <div className="relative overflow-hidden rounded-2xl border border-sidebar-border/40 bg-linear-to-br from-card via-secondary to-accent p-4 text-left text-sidebar-primary-foreground shadow-md group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-xl group-data-[collapsible=icon]:bg-sidebar-primary group-data-[collapsible=icon]:bg-none group-data-[collapsible=icon]:p-1.5">
            <LogoutCardWaves />

            <div className="relative flex flex-col gap-3.5 group-data-[collapsible=icon]:gap-0">
              <div className="flex flex-col gap-2.5 group-data-[collapsible=icon]:hidden">
                <div className="flex items-center justify-between">
                  <span className="flex size-9 items-center justify-center rounded-md bg-sidebar text-sidebar-foreground shadow-sm ring-2 ring-white/80">
                    <HiOutlineArrowRightOnRectangle className="size-4" />
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="text-base font-bold leading-tight tracking-tight text-sidebar-primary-foreground">
                    {adminCopy.shell.logoutTitle}
                  </p>
                  <p className="text-xs leading-snug text-sidebar-primary-foreground/70">
                    {adminCopy.shell.logoutDescription}
                  </p>
                </div>
              </div>

              <form action={adminLogoutAction} className="w-full group-data-[collapsible=icon]:w-auto">
                <LogoutSubmitButton />
              </form>
            </div>
          </div>
        </SidebarFooter>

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
            <div className="flex items-center">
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
                className="relative z-10 flex size-10 items-center justify-center rounded-full bg-sidebar text-sidebar-foreground transition-colors hover:bg-sidebar-accent focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <HiOutlineBell className="size-5" />
              </button>

              <MetaballBridge />

              <button
                type="button"
                className="relative z-10 flex h-10 items-center gap-2.5 rounded-full bg-sidebar pr-4 pl-1.5 text-sidebar-foreground transition-colors hover:bg-sidebar-accent focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

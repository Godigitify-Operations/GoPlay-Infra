"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HiOutlineArrowTopRightOnSquare,
  HiOutlineBars3,
  HiOutlineMagnifyingGlass,
} from "react-icons/hi2";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { AdminSidebarNav } from "@/features/admin-shell/components/admin-sidebar-nav";
import { cn } from "@/lib/utils";

function BrandMark() {
  return (
    <Link
      href={routes.admin.dashboard}
      className="flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring rounded-md"
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
        {adminCopy.brand.initials}
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-sm font-semibold text-sidebar-foreground">
          {adminCopy.brand.name}
        </span>
        <span className="text-xs text-muted-foreground">
          {adminCopy.brand.panelLabel}
        </span>
      </span>
    </Link>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-16 items-center px-5">
          <BrandMark />
        </div>
        <Separator className="bg-sidebar-border" />
        <AdminSidebarNav />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-sm sm:px-6">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label={adminCopy.shell.openMenu}
                />
              }
            >
              <HiOutlineBars3 className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-64 bg-sidebar p-0 text-sidebar-foreground"
            >
              <SheetHeader className="flex h-16 flex-row items-center border-b border-sidebar-border px-5 py-0">
                <SheetTitle className="sr-only">
                  {adminCopy.brand.name}
                </SheetTitle>
                <BrandMark />
              </SheetHeader>
              <AdminSidebarNav onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>

          <div className="relative hidden max-w-sm flex-1 sm:block">
            <HiOutlineMagnifyingGlass className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder={adminCopy.shell.searchPlaceholder}
              className="h-9 pl-8"
              aria-label={adminCopy.shell.searchPlaceholder}
            />
          </div>

          <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
            <Badge
              variant="secondary"
              className="hidden bg-accent text-accent-foreground sm:inline-flex"
            >
              {adminCopy.shell.previewNotice}
            </Badge>

            <Link
              href={routes.home}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              <span>{adminCopy.shell.viewSite}</span>
              <HiOutlineArrowTopRightOnSquare className="size-3.5" />
            </Link>

            <div className="flex items-center gap-2 pl-1">
              <Avatar className="size-8 border border-border">
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {adminCopy.brand.initials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium sm:inline">
                {adminCopy.shell.adminRole}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

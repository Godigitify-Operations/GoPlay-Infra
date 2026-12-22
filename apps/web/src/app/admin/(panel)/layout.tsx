import { Skeleton } from "@goplay/ui/components/skeleton";
import { Suspense } from "react";

import { AdminShell } from "@/components/admin/admin-shell";

/**
 * Every admin page except login. The shell reads the URL (active menu item,
 * page ids), so it renders in the browser: the server only prerenders this
 * skeleton. proxy.ts already sent visitors without a cookie to /admin/login;
 * an expired session is caught by the first API call.
 */
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

function ShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-paper" aria-busy="true" aria-label="Loading admin">
      <div className="hidden w-60 border-r bg-background md:block" />
      <div className="flex-1 p-8">
        <Skeleton className="mb-6 h-8 w-48" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}

"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@goplay/ui/components/card";
import { Skeleton } from "@goplay/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { PageHeader } from "@/components/admin/admin-shell";
import { adminApi, unwrap } from "@/lib/admin/api";
import { keys, useMe } from "@/lib/admin/hooks";

const TILES = [
  { key: "categories", label: "Product categories", href: "/admin/categories" },
  { key: "products", label: "Products", href: "/admin/products" },
  { key: "services", label: "Services", href: "/admin/services" },
  { key: "projects", label: "Projects", href: "/admin/projects" },
  { key: "industries", label: "Industries", href: "/admin/industries" },
  { key: "media", label: "Media files", href: "/admin/media" },
] as const;

export default function DashboardPage() {
  const { data: me } = useMe();
  const { data } = useQuery({
    queryKey: keys.dashboard,
    queryFn: () => unwrap(adminApi.GET("/api/admin/dashboard")),
  });
  return (
    <>
      <PageHeader
        title={me ? `Hello, ${me.name.split(" ")[0]}` : "Dashboard"}
        description="What's on the website today."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TILES.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card className="transition-colors hover:border-primary">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {data ? (
                  <p className="text-3xl font-semibold text-ink tabular-nums">{data[t.key]}</p>
                ) : (
                  <Skeleton className="h-9 w-16" />
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        New enquiries: {data?.new_enquiries ?? "…"} (the enquiries inbox arrives in the next step).
      </p>
    </>
  );
}

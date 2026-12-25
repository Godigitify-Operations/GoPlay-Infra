import Link from "next/link";
import { HiOutlineArrowRight } from "react-icons/hi2";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { StatusBadge } from "@/features/admin-shared/components/status-badge";
import type { LowStockItem } from "@/features/dashboard/types";
import { cn } from "@/lib/utils";

interface LowStockCardProps {
  items: LowStockItem[];
}

export function LowStockCard({ items }: LowStockCardProps) {
  const copy = adminCopy.dashboard.sections.lowStock;

  return (
    <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold">
            {copy.title}
          </CardTitle>
          <CardDescription>{copy.description}</CardDescription>
        </div>
        <Link
          href={routes.admin.shopProducts}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "rounded-full",
          )}
        >
          <span>{copy.viewAll}</span>
          <HiOutlineArrowRight className="size-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 pt-2">
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {copy.empty}
          </p>
        ) : (
          items.map((item) => {
            const maxRef = Math.max(item.threshold * 2, 1);
            const percent = Math.min(100, Math.round((item.stock / maxRef) * 100));
            const isCritical = item.stock <= 2;
            const tone = isCritical ? "danger" : "warning";
            const fillColor = isCritical ? "var(--destructive)" : "var(--chart-1)";

            return (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-xl border border-border/50 bg-muted/20 p-3 transition-colors hover:border-border hover:bg-muted/35"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.productName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.variantLabel} · {copy.skuPrefix}: {item.sku}
                    </p>
                  </div>
                  <StatusBadge
                    label={`${item.stock} ${copy.remainingSuffix}`}
                    tone={tone}
                  />
                </div>

                {/* Hatched capsule stock meter with dot marker */}
                <div
                  className="relative flex h-2.5 w-full items-center rounded-full"
                  aria-label={`${adminCopy.dashboard.charts.stockHealthLabel}: ${percent}%`}
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(-45deg, transparent, transparent 3px, var(--border) 3px, var(--border) 5px)",
                  }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(percent, 8)}%`,
                      backgroundColor: fillColor,
                    }}
                  />
                  <span
                    className="pointer-events-none size-3 shrink-0 -ml-2 rounded-full border-2 bg-card shadow-xs"
                    style={{ borderColor: fillColor }}
                  />
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

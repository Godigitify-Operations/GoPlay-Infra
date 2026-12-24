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
import { Progress } from "@/components/ui/progress";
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
    <Card className="border-border/80 bg-card shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold">
            {copy.title}
          </CardTitle>
          <CardDescription>{copy.description}</CardDescription>
        </div>
        <Link
          href={routes.admin.shopProducts}
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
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
            const percent = Math.min(
              100,
              Math.round((item.stock / Math.max(item.threshold * 2, 1)) * 100),
            );
            const tone = item.stock <= 2 ? "danger" : "warning";

            return (
              <div
                key={item.id}
                className="flex flex-col gap-1.5 border-b border-border/60 pb-3 last:border-b-0 last:pb-0"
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
                <Progress value={percent} className="h-1.5 bg-muted" />
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

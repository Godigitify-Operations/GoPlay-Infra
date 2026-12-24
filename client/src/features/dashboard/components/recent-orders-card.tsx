"use client";

import Link from "next/link";
import { useState } from "react";
import { HiOutlineArrowRight } from "react-icons/hi2";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { orderStatusTones } from "@/config/admin";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { StatusBadge } from "@/features/admin-shared/components/status-badge";
import { TablePagination } from "@/features/dashboard/components/table-pagination";
import type { RecentOrderItem } from "@/features/dashboard/types";
import { formatPaiseToCurrency, formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface RecentOrdersCardProps {
  items: RecentOrderItem[];
}

const PAGE_SIZE = 5;

export function RecentOrdersCard({ items }: RecentOrdersCardProps) {
  const copy = adminCopy.dashboard.sections.recentOrders;
  const [page, setPage] = useState(1);
  const start = (page - 1) * PAGE_SIZE;
  const paginatedItems = items.slice(start, start + PAGE_SIZE);
  const maxTotal = Math.max(...items.map((item) => item.totalPaise), 1);

  return (
    <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
      <CardContent className="flex flex-col gap-3 px-0 py-0">
        <div className="flex items-start justify-between gap-4 px-5">
          <div className="space-y-0.5">
            <CardTitle className="text-base font-semibold">
              {copy.title}
            </CardTitle>
            <CardDescription>{copy.description}</CardDescription>
          </div>
          <Link
            href={routes.admin.orders}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "shrink-0 rounded-full",
            )}
          >
            <span>{copy.viewAll}</span>
            <HiOutlineArrowRight className="size-3.5" />
          </Link>
        </div>
        {items.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">
            {copy.empty}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">{copy.columns.orderNo}</TableHead>
                  <TableHead>{copy.columns.customer}</TableHead>
                  <TableHead>{copy.columns.total}</TableHead>
                  <TableHead>{copy.columns.status}</TableHead>
                  <TableHead className="pr-5 text-right">
                    {copy.columns.date}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedItems.map((item) => {
                  const share = Math.max(
                    12,
                    Math.round((item.totalPaise / maxTotal) * 100),
                  );
                  const isLargest = item.totalPaise === maxTotal;

                  return (
                    <TableRow key={item.id} className="hover:bg-muted/35">
                      <TableCell className="pl-5 font-medium text-primary">
                        <Link
                          href={routes.admin.orderDetail(item.id)}
                          className="hover:underline"
                        >
                          {item.orderNo}
                        </Link>
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {item.customerName}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1.5">
                          <span className="font-medium tabular-nums text-foreground">
                            {formatPaiseToCurrency(item.totalPaise)}
                          </span>
                          {/* Proportional capsule value bar inside hatched track */}
                          <div
                            className="h-1.5 w-24 overflow-hidden rounded-full"
                            aria-label={`${adminCopy.dashboard.charts.orderShareLabel}: ${share}%`}
                            style={{
                              backgroundImage:
                                "repeating-linear-gradient(-45deg, transparent, transparent 3px, var(--border) 3px, var(--border) 4.5px)",
                            }}
                          >
                            <div
                              className={cn(
                                "h-full rounded-full transition-all duration-300",
                                isLargest ? "bg-chart-peak" : "bg-chart-1",
                              )}
                              style={{ width: `${share}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={
                            adminCopy.statuses.order[item.status] ?? item.status
                          }
                          tone={orderStatusTones[item.status] ?? "neutral"}
                        />
                      </TableCell>
                      <TableCell className="pr-5 text-right text-muted-foreground">
                        {formatShortDate(item.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            <TablePagination
              page={page}
              pageSize={PAGE_SIZE}
              totalItems={items.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

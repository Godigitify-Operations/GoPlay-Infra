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
import { enquiryStatusTones } from "@/config/admin";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { StatusBadge } from "@/features/admin-shared/components/status-badge";
import { TablePagination } from "@/features/dashboard/components/table-pagination";
import type { EnquiryStatus, RecentEnquiryItem } from "@/features/dashboard/types";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface RecentEnquiriesCardProps {
  items: RecentEnquiryItem[];
}

const PAGE_SIZE = 5;

const STAGE_INDEX: Record<EnquiryStatus, number> = {
  new: 1,
  contacted: 2,
  site_visit: 3,
  quoted: 3,
  won: 4,
  lost: 0,
};

const TOTAL_STAGES = 4;

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function RecentEnquiriesCard({ items }: RecentEnquiriesCardProps) {
  const copy = adminCopy.dashboard.sections.recentEnquiries;
  const [page, setPage] = useState(1);
  const start = (page - 1) * PAGE_SIZE;
  const paginatedItems = items.slice(start, start + PAGE_SIZE);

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
            href={routes.admin.enquiries}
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
                  <TableHead className="pl-5">{copy.columns.enquiryNo}</TableHead>
                  <TableHead>{copy.columns.customer}</TableHead>
                  <TableHead>{copy.columns.sport}</TableHead>
                  <TableHead>{copy.columns.status}</TableHead>
                  <TableHead className="pr-5 text-right">
                    {copy.columns.date}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedItems.map((item) => {
                  const stage = STAGE_INDEX[item.status] ?? 0;
                  return (
                    <TableRow key={item.id} className="hover:bg-muted/35">
                      <TableCell className="pl-5 font-medium text-primary">
                        <Link
                          href={routes.admin.enquiryDetail(item.id)}
                          className="hover:underline"
                        >
                          {item.enquiryNo}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                            {getInitials(item.contactName)}
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className="truncate font-medium text-foreground">
                              {item.contactName}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {item.location}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {item.sport}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1.5">
                          <StatusBadge
                            label={
                              adminCopy.statuses.enquiry[item.status] ??
                              item.status
                            }
                            tone={enquiryStatusTones[item.status] ?? "neutral"}
                          />
                          <div
                            className="flex items-center gap-1"
                            aria-label={`${adminCopy.dashboard.charts.pipelineStageLabel}: ${stage}/${TOTAL_STAGES}`}
                          >
                            {Array.from({ length: TOTAL_STAGES }).map(
                              (_, index) => {
                                const filled = index < stage;
                                return (
                                  <span
                                    key={index}
                                    className={cn(
                                      "h-1 w-4 rounded-full transition-colors",
                                      filled
                                        ? stage === TOTAL_STAGES
                                          ? "bg-chart-peak"
                                          : "bg-chart-1"
                                        : "bg-muted",
                                    )}
                                    style={
                                      !filled
                                        ? {
                                            backgroundImage:
                                              "repeating-linear-gradient(-45deg, transparent, transparent 2px, var(--border) 2px, var(--border) 3px)",
                                          }
                                        : undefined
                                    }
                                  />
                                );
                              },
                            )}
                          </div>
                        </div>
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

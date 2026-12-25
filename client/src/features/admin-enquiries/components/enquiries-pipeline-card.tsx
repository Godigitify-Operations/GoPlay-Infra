"use client";

import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { adminCopy } from "@/content/en/admin";
import type { AdminEnquiry } from "@/features/admin-enquiries/types";
import type { EnquiryStatus } from "@/features/dashboard/types";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

interface EnquiriesPipelineCardProps {
  enquiries: AdminEnquiry[];
  activeStatus: EnquiryStatus | "all";
  onSelectStatus: (status: EnquiryStatus | "all") => void;
}

const STAGE_ORDER: EnquiryStatus[] = [
  "new",
  "contacted",
  "site_visit",
  "quoted",
  "won",
  "lost",
];

const STAGE_BAR_CLASS: Record<EnquiryStatus, string> = {
  new: "bg-linear-to-t from-chart-1/80 to-chart-1",
  contacted: "bg-linear-to-t from-chart-2/80 to-chart-2",
  site_visit: "bg-linear-to-t from-chart-3/85 to-chart-3",
  quoted: "bg-linear-to-t from-chart-4/85 to-chart-4",
  won: "bg-linear-to-t from-chart-peak/85 to-chart-peak",
  lost: "bg-linear-to-t from-destructive/75 to-destructive/90",
};

export function EnquiriesPipelineCard({
  enquiries,
  activeStatus,
  onSelectStatus,
}: EnquiriesPipelineCardProps) {
  const copy = adminCopy.enquiries;
  const total = enquiries.length;

  const statusCounts = STAGE_ORDER.map((status) => {
    const count = enquiries.filter((item) => item.status === status).length;
    const percent = total > 0 ? Math.round((count / total) * 100) : 0;
    return { status, count, percent };
  });

  const maxCount = Math.max(1, ...statusCounts.map((item) => item.count));

  return (
    <Card className="h-full rounded-2xl border-border/60 bg-card shadow-xs">
      <CardContent className="flex h-full flex-col gap-5 px-5 py-0">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-0.5">
            <CardTitle className="text-base font-semibold">
              {copy.pipelineTitle}
            </CardTitle>
            <CardDescription>{copy.pipelineDescription}</CardDescription>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold tabular-nums text-primary">
            {formatNumber(total)} {adminCopy.dashboard.charts.gaugeCountSuffix}
          </span>
        </div>

        {/* Vertical pill stage columns */}
        <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {statusCounts.map(({ status, count, percent }) => {
            const isSelected = activeStatus === status;
            const fillHeight =
              count > 0 ? Math.max(22, Math.round((count / maxCount) * 100)) : 0;

            return (
              <button
                key={status}
                type="button"
                onClick={() => onSelectStatus(isSelected ? "all" : status)}
                className={cn(
                  "flex h-full flex-col items-center gap-3 rounded-2xl px-3 py-5 text-center transition-all duration-150 hover:-translate-y-0.5 hover:shadow-xs",
                  isSelected
                    ? "bg-primary/8 ring-2 ring-primary/35"
                    : "bg-muted/45 hover:bg-muted/70",
                )}
              >
                <span className="text-xl font-bold leading-none tabular-nums text-foreground">
                  {formatNumber(count)}
                </span>

                <div
                  className="flex min-h-32 w-8 flex-1 items-end overflow-hidden rounded-full bg-muted/80"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(-45deg, transparent, transparent 3px, var(--border) 3px, var(--border) 4.5px)",
                  }}
                >
                  <div
                    className={cn(
                      "w-full rounded-full transition-all duration-300",
                      STAGE_BAR_CLASS[status],
                    )}
                    style={{ height: `${fillHeight}%` }}
                  />
                </div>

                <div className="space-y-0.5">
                  <p className="text-xs font-semibold leading-tight text-foreground">
                    {adminCopy.statuses.enquiry[status] ?? status}
                  </p>
                  <p className="text-[11px] tabular-nums text-muted-foreground">
                    {percent}%
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { enquiryStatusTones } from "@/config/admin";
import { adminCopy } from "@/content/en/admin";
import { StatusBadge } from "@/features/admin-shared/components/status-badge";
import type { EnquiryStatusSlice } from "@/features/dashboard/types";
import { formatNumber } from "@/lib/format";

interface EnquiryBreakdownCardProps {
  slices: EnquiryStatusSlice[];
}

export function EnquiryBreakdownCard({ slices }: EnquiryBreakdownCardProps) {
  const total = slices.reduce((sum, slice) => sum + slice.count, 0);

  return (
    <Card className="rounded-lg border-border/60 bg-card shadow-xs">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">
          {adminCopy.dashboard.charts.enquiryBreakdownTitle}
        </CardTitle>
        <CardDescription>
          {adminCopy.dashboard.charts.enquiryBreakdownDescription}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 pt-2">
        {slices.map((slice) => {
          const percent =
            total > 0 ? Math.round((slice.count / total) * 100) : 0;
          const label =
            adminCopy.statuses.enquiry[slice.status] ?? slice.status;
          const tone = enquiryStatusTones[slice.status] ?? "neutral";

          return (
            <div key={slice.status} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <StatusBadge label={label} tone={tone} />
                <span className="font-medium tabular-nums text-foreground">
                  {formatNumber(slice.count)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    ({percent}%)
                  </span>
                </span>
              </div>
              <Progress value={percent} className="h-2 bg-muted" />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

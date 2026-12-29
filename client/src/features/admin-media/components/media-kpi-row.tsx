import type { IconType } from "react-icons";
import {
  HiOutlineArrowUpRight,
  HiOutlineCircleStack,
  HiOutlinePhoto,
  HiOutlineSparkles,
  HiOutlineSwatch,
} from "react-icons/hi2";

import { Card, CardContent } from "@/components/ui/card";
import { statusToneClasses, type StatusTone } from "@/config/admin";
import { adminCopy } from "@/content/en/admin";
import type { MediaSummary } from "@/features/admin-media/types";
import { formatBytes } from "@/features/admin-media/utils";
import { HatchedRingAccent } from "@/features/dashboard/components/hatched-ring-accent";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

interface MediaKpiRowProps {
  summary: MediaSummary;
}

interface KpiCardItem {
  key: string;
  label: string;
  helper: string;
  value: string;
  icon: IconType;
  percent: number;
  barClass: string;
  badgeLabel: string;
  badgeTone: StatusTone;
  isHero?: boolean;
}

export function MediaKpiRow({ summary }: MediaKpiRowProps) {
  const copy = adminCopy.media.summary;
  const total = Math.max(0, summary.total);
  const toPercent = (count: number) =>
    total > 0 ? Math.min(100, Math.round((count / total) * 100)) : 0;

  const photosPct = toPercent(summary.photosCount);
  const vectorsPct = toPercent(summary.vectorsCount);

  const items: KpiCardItem[] = [
    {
      key: "total",
      label: copy.total,
      helper: copy.totalHelper,
      value: formatNumber(summary.total),
      icon: HiOutlinePhoto,
      percent: total > 0 ? 100 : 0,
      barClass: "bg-sidebar-primary",
      badgeLabel: `${summary.total} ${adminCopy.media.assetsSuffix}`,
      badgeTone: "info",
      isHero: true,
    },
    {
      key: "photos",
      label: copy.photos,
      helper: copy.photosHelper,
      value: formatNumber(summary.photosCount),
      icon: HiOutlineSparkles,
      percent: photosPct,
      barClass: "bg-chart-peak",
      badgeLabel: `${photosPct}% ${adminCopy.media.shareSuffix}`,
      badgeTone: "success",
    },
    {
      key: "vectors",
      label: copy.vectors,
      helper: copy.vectorsHelper,
      value: formatNumber(summary.vectorsCount),
      icon: HiOutlineSwatch,
      percent: vectorsPct,
      barClass: "bg-chart-1",
      badgeLabel: `${vectorsPct}% ${adminCopy.media.shareSuffix}`,
      badgeTone: "info",
    },
    {
      key: "storage",
      label: copy.storage,
      helper: copy.storageHelper,
      value: formatBytes(summary.totalBytes),
      icon: HiOutlineCircleStack,
      percent: total > 0 ? 100 : 0,
      barClass: "bg-chart-1",
      badgeLabel: `${photosPct}% raster`,
      badgeTone: "warning",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        const isHero = Boolean(item.isHero);

        return (
          <Card
            key={item.key}
            className={cn(
              "relative overflow-hidden rounded-2xl py-3.5 shadow-xs transition-all duration-200",
              isHero
                ? "border-transparent bg-sidebar text-sidebar-foreground shadow-sm"
                : "border-border/60 bg-card hover:border-primary/40 hover:shadow-sm",
            )}
          >
            {isHero ? <HatchedRingAccent /> : null}

            <CardContent className="relative flex flex-col gap-2.5 px-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full",
                      isHero
                        ? "bg-sidebar-foreground/15 text-sidebar-foreground"
                        : "bg-primary/10 text-primary",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <p
                    className={cn(
                      "truncate text-sm font-medium",
                      isHero
                        ? "text-sidebar-foreground/85"
                        : "text-muted-foreground",
                    )}
                  >
                    {item.label}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border",
                    isHero
                      ? "border-sidebar-foreground/20 bg-sidebar-primary text-sidebar-primary-foreground"
                      : "border-border/80 bg-background text-muted-foreground",
                  )}
                >
                  <HiOutlineArrowUpRight className="size-3.5" />
                </span>
              </div>

              <p
                className={cn(
                  "text-3xl leading-tight font-bold tracking-tight tabular-nums",
                  isHero ? "text-sidebar-foreground" : "text-card-foreground",
                )}
              >
                {item.value}
              </p>

              <div className="flex items-center gap-2 text-xs">
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 font-medium tabular-nums",
                    isHero
                      ? "bg-sidebar-foreground/15 text-sidebar-foreground"
                      : statusToneClasses[item.badgeTone],
                  )}
                >
                  {item.badgeLabel}
                </span>
                <span
                  className={cn(
                    "truncate",
                    isHero
                      ? "text-sidebar-foreground/70"
                      : "text-muted-foreground",
                  )}
                >
                  {item.helper}
                </span>
              </div>

              <div
                aria-label={`${item.label}: ${item.percent}%`}
                className={cn(
                  "mt-0.5 h-1.5 w-full overflow-hidden rounded-full",
                  isHero ? "bg-sidebar-foreground/15" : "bg-muted/80",
                )}
                style={
                  isHero
                    ? undefined
                    : {
                        backgroundImage:
                          "repeating-linear-gradient(-45deg, transparent, transparent 3px, var(--border) 3px, var(--border) 4.5px)",
                      }
                }
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    item.barClass,
                  )}
                  style={{
                    width: `${Math.max(item.percent > 0 ? 6 : 0, item.percent)}%`,
                  }}
                />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}

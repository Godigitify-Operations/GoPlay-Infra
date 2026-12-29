"use client";

import type { IconType } from "react-icons";
import {
  LuAward,
  LuBuilding2,
  LuGraduationCap,
  LuHouse,
  LuLandmark,
  LuLayoutGrid,
} from "react-icons/lu";

import { adminCopy } from "@/content/en/admin";
import type {
  AdminProject,
  ProjectSegmentInfo,
} from "@/features/admin-projects/types";
import { HatchedRingAccent } from "@/features/dashboard/components/hatched-ring-accent";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProjectsSegmentsCardProps {
  segments: ProjectSegmentInfo[];
  projects: AdminProject[];
  activeSegment: string;
  onSelectSegment: (slug: string) => void;
}

interface SegmentTile {
  slug: string;
  name: string;
  count: number;
  percent: number;
  icon: IconType;
}

const SEGMENT_ICONS: Record<string, IconType> = {
  all: LuLayoutGrid,
  schools: LuGraduationCap,
  academies: LuAward,
  societies: LuBuilding2,
  public: LuLandmark,
  homes: LuHouse,
};

export function ProjectsSegmentsCard({
  segments,
  projects,
  activeSegment,
  onSelectSegment,
}: ProjectsSegmentsCardProps) {
  const copy = adminCopy.projects;
  const total = Math.max(1, projects.length);

  const tiles: SegmentTile[] = [
    {
      slug: "all",
      name: copy.allSegments,
      count: projects.length,
      percent: projects.length > 0 ? 100 : 0,
      icon: SEGMENT_ICONS.all ?? LuLayoutGrid,
    },
    ...segments.map((segment) => {
      const count = projects.filter(
        (item) => item.segmentSlug === segment.slug,
      ).length;
      return {
        slug: segment.slug,
        name: segment.name,
        count,
        percent: Math.round((count / total) * 100),
        icon: SEGMENT_ICONS[segment.slug] ?? LuLayoutGrid,
      };
    }),
  ];

  return (
    <div className="flex flex-col gap-3.5 border-b border-border/50 pb-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          {copy.segmentsTitle}
        </h2>
        <p className="text-xs text-muted-foreground">
          {copy.segmentsDescription}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((tile) => {
          const isActive = activeSegment === tile.slug;
          const Icon = tile.icon;

          return (
            <button
              key={tile.slug}
              type="button"
              onClick={() => onSelectSegment(tile.slug)}
              className={cn(
                "group relative flex flex-col items-start gap-2.5 overflow-hidden rounded-2xl border p-4 text-left shadow-xs transition-all duration-150 focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:outline-none",
                isActive
                  ? "border-transparent bg-sidebar text-sidebar-foreground shadow-sm"
                  : "border-border/60 bg-card text-foreground hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm",
              )}
            >
              {isActive ? <HatchedRingAccent /> : null}

              <div className="relative flex w-full items-start justify-between gap-2">
                <span
                  className={cn(
                    "text-3xl leading-none font-bold tracking-tight tabular-nums",
                    isActive ? "text-sidebar-foreground" : "text-foreground",
                  )}
                >
                  {formatNumber(tile.count)}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors",
                    isActive
                      ? "bg-sidebar-foreground/15 text-sidebar-foreground"
                      : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground",
                  )}
                >
                  <Icon className="size-4" />
                </span>
              </div>

              <span
                className={cn(
                  "relative line-clamp-1 text-sm font-semibold",
                  isActive ? "text-sidebar-foreground/95" : "text-foreground",
                )}
              >
                {tile.name}
              </span>

              <div
                aria-hidden="true"
                className={cn(
                  "relative h-1.5 w-full overflow-hidden rounded-full",
                  isActive ? "bg-sidebar-foreground/15" : "bg-muted/80",
                )}
                style={
                  isActive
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
                    isActive ? "bg-sidebar-primary" : "bg-chart-1",
                  )}
                  style={{
                    width: `${Math.max(tile.percent > 0 ? 8 : 0, tile.percent)}%`,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

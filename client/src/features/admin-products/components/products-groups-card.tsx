"use client";

import type { IconType } from "react-icons";
import {
  LuLayers,
  LuLayoutGrid,
  LuShirt,
  LuTarget,
  LuTrees,
  LuTrophy,
} from "react-icons/lu";

import { adminCopy } from "@/content/en/admin";
import type {
  AdminProduct,
  ProductCategoryInfo,
} from "@/features/admin-products/types";
import { HatchedRingAccent } from "@/features/dashboard/components/hatched-ring-accent";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProductsGroupsCardProps {
  groups: ProductCategoryInfo[];
  products: AdminProduct[];
  activeGroup: string;
  onSelectGroup: (slug: string) => void;
}

interface CategoryTile {
  slug: string;
  name: string;
  count: number;
  notLiveCount: number;
  percent: number;
  icon: IconType;
}

const CATEGORY_ICONS: Record<string, IconType> = {
  all: LuLayoutGrid,
  sports: LuTrophy,
  "play-and-spaces": LuTrees,
  training: LuTarget,
  flooring: LuLayers,
  merchandise: LuShirt,
};

export function ProductsGroupsCard({
  groups,
  products,
  activeGroup,
  onSelectGroup,
}: ProductsGroupsCardProps) {
  const copy = adminCopy.products;
  const total = Math.max(1, products.length);
  const totalNotLive = products.filter(
    (item) => item.status !== "published",
  ).length;

  const tiles: CategoryTile[] = [
    {
      slug: "all",
      name: "All products",
      count: products.length,
      notLiveCount: totalNotLive,
      percent: products.length > 0 ? 100 : 0,
      icon: CATEGORY_ICONS.all ?? LuLayoutGrid,
    },
    ...groups.map((group) => {
      const items = products.filter((item) => item.categorySlug === group.slug);
      return {
        slug: group.slug,
        name: group.name,
        count: items.length,
        notLiveCount: items.filter((item) => item.status !== "published").length,
        percent: Math.round((items.length / total) * 100),
        icon: CATEGORY_ICONS[group.slug] ?? LuLayoutGrid,
      };
    }),
  ];

  return (
    <div className="flex flex-col gap-3.5 border-b border-border/50 pb-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          {copy.groupsTitle}
        </h2>
        <p className="text-xs text-muted-foreground">
          {copy.groupsDescription}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((tile) => {
          const isActive = activeGroup === tile.slug;
          const hasNotLive = tile.notLiveCount > 0;
          const Icon = tile.icon;

          return (
            <button
              key={tile.slug}
              type="button"
              onClick={() => onSelectGroup(tile.slug)}
              className={cn(
                "group relative flex flex-col items-start gap-2.5 overflow-hidden rounded-2xl border p-4 text-left shadow-xs transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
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

              <div className="relative flex w-full items-center justify-between gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums",
                    hasNotLive
                      ? "bg-status-warning text-status-warning-foreground"
                      : "bg-status-success text-status-success-foreground",
                  )}
                >
                  {hasNotLive
                    ? `${formatNumber(tile.notLiveCount)} not live`
                    : "All live"}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-medium tabular-nums",
                    isActive
                      ? "text-sidebar-foreground/70"
                      : "text-muted-foreground",
                  )}
                >
                  {tile.percent}%
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

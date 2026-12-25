"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { HiOutlinePhone } from "react-icons/hi2";

import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import type { AdminEnquiry } from "@/features/admin-enquiries/types";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface EnquiriesFollowUpsCardProps {
  enquiries: AdminEnquiry[];
}

const TODAY_ISO = "2026-12-25";

const WEEK_DAYS = [
  { iso: "2026-12-22", day: "TUE", date: "22" },
  { iso: "2026-12-23", day: "WED", date: "23" },
  { iso: "2026-12-24", day: "THU", date: "24" },
  { iso: "2026-12-25", day: "FRI", date: "25" },
  { iso: "2026-12-26", day: "SAT", date: "26" },
  { iso: "2026-12-27", day: "SUN", date: "27" },
  { iso: "2026-12-28", day: "MON", date: "28" },
] as const;

const AVATAR_TONES = [
  "bg-primary text-primary-foreground",
  "bg-chart-peak text-white",
  "bg-status-warning-foreground text-white",
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function CourtWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 120"
      className="pointer-events-none absolute -right-4 top-1/2 h-32 w-44 -translate-y-1/2 text-white/15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="6" y="6" width="168" height="108" rx="4" />
      <line x1="90" y1="6" x2="90" y2="114" />
      <circle cx="90" cy="60" r="20" />
      <rect x="6" y="32" width="32" height="56" />
      <rect x="142" y="32" width="32" height="56" />
    </svg>
  );
}

export function EnquiriesFollowUpsCard({
  enquiries,
}: EnquiriesFollowUpsCardProps) {
  const copy = adminCopy.enquiries;
  const [selectedDay, setSelectedDay] = useState<string>(TODAY_ISO);

  const openFollowUps = useMemo(
    () =>
      enquiries
        .filter(
          (item): item is AdminEnquiry & { followUpDate: string } =>
            item.followUpDate !== null &&
            item.status !== "won" &&
            item.status !== "lost",
        )
        .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate)),
    [enquiries],
  );

  const countByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of openFollowUps) {
      map.set(item.followUpDate, (map.get(item.followUpDate) ?? 0) + 1);
    }
    return map;
  }, [openFollowUps]);

  const dueTodayCount = countByDate.get(TODAY_ISO) ?? 0;

  const spotlight =
    openFollowUps.find((item) => item.followUpDate === selectedDay) ??
    openFollowUps[0] ??
    null;

  const queueItems = openFollowUps
    .filter((item) => item.id !== spotlight?.id)
    .slice(0, 3);

  const spotlightLabel = spotlight
    ? spotlight.followUpDate === TODAY_ISO
      ? `${copy.upcomingNextUp} · ${copy.upcomingToday}, ${formatShortDate(spotlight.followUpDate)}`
      : `${copy.upcomingNextUp} · ${formatShortDate(spotlight.followUpDate)}`
    : null;

  return (
    <Card className="h-full rounded-2xl border-border/60 bg-card shadow-xs">
      <CardContent className="flex h-full flex-col gap-5 px-5 py-0">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base font-semibold">
            {copy.upcomingTitle}
          </CardTitle>
          <span className="rounded-full bg-status-warning px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-status-warning-foreground">
            {dueTodayCount} {copy.upcomingCountSuffix}
          </span>
        </div>

        {/* 7-day strip */}
        <div className="grid grid-cols-7 gap-1.5">
          {WEEK_DAYS.map((day) => {
            const count = countByDate.get(day.iso) ?? 0;
            const isSelected = selectedDay === day.iso;
            const dotCount = Math.min(2, count);

            return (
              <button
                key={day.iso}
                type="button"
                onClick={() => setSelectedDay(day.iso)}
                className={cn(
                  "flex flex-col items-center justify-start gap-1 rounded-full py-2.5 text-center transition-all duration-150",
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/50 text-foreground hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "text-[9px] font-semibold tracking-wide",
                    isSelected
                      ? "text-primary-foreground/85"
                      : "text-muted-foreground",
                  )}
                >
                  {day.day}
                </span>
                <span className="text-xs font-bold leading-tight tabular-nums">
                  {day.date}
                </span>
                <span className="mt-0.5 flex h-1.5 items-center gap-0.5">
                  {Array.from({ length: dotCount }).map((_, idx) => (
                    <span
                      key={idx}
                      className={cn(
                        "size-1 rounded-full",
                        isSelected ? "bg-white" : "bg-foreground/75",
                      )}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        {/* Hero spotlight card */}
        {spotlight ? (
          <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-sidebar via-sidebar to-primary p-4 text-sidebar-foreground shadow-sm">
            <CourtWatermark />

            <div className="relative flex flex-col gap-4">
              <p className="text-[11px] font-semibold text-status-warning">
                {spotlightLabel}
              </p>

              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-chart-2/85 text-xs font-bold text-white ring-2 ring-white/20">
                  {getInitials(spotlight.contactName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight text-white">
                    {spotlight.contactName}
                  </p>
                  <p className="truncate text-[11px] text-white/75">
                    {spotlight.sport} · {spotlight.location}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${spotlight.phone}`}
                  className="inline-flex h-9 items-center justify-center rounded-full border border-transparent bg-white px-4 text-xs font-semibold leading-none text-sidebar shadow-xs transition-colors hover:bg-white/90"
                >
                  {copy.upcomingCallNow}
                </a>
                <Link
                  href={routes.admin.enquiryDetail(spotlight.id)}
                  className="inline-flex h-9 items-center justify-center rounded-full border border-white/25 bg-white/10 px-4 text-xs font-semibold leading-none text-white transition-colors hover:bg-white/20"
                >
                  {copy.upcomingOpenLead}
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {copy.upcomingEmpty}
          </p>
        )}

        {/* Upcoming queue with subtle vertical connector */}
        {queueItems.length > 0 ? (
          <ul className="flex flex-col pt-0.5">
            {queueItems.map((item, idx) => {
              const isLast = idx === queueItems.length - 1;
              const isToday = item.followUpDate === TODAY_ISO;

              return (
                <li
                  key={item.id}
                  className={cn(
                    "relative flex items-center gap-3",
                    !isLast && "pb-4",
                  )}
                >
                  {!isLast ? (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-[15.5px] top-9 w-px bg-border"
                    />
                  ) : null}

                  <span
                    className={cn(
                      "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold shadow-xs",
                      AVATAR_TONES[idx % AVATAR_TONES.length],
                    )}
                  >
                    {getInitials(item.contactName)}
                  </span>

                  <Link
                    href={routes.admin.enquiryDetail(item.id)}
                    className="flex min-w-0 flex-1 flex-col"
                  >
                    <span className="truncate text-xs font-semibold text-foreground hover:text-primary">
                      {item.contactName}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {item.sport} · {item.location}
                    </span>
                  </Link>

                  <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold tabular-nums text-primary">
                    {isToday
                      ? copy.upcomingToday
                      : formatShortDate(item.followUpDate)}
                  </span>

                  <a
                    href={`tel:${item.phone}`}
                    aria-label={`Call ${item.contactName}`}
                    className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border/80 bg-card text-primary transition-colors hover:border-primary/40 hover:bg-primary/5"
                  >
                    <HiOutlinePhone className="size-3.5" />
                  </a>
                </li>
              );
            })}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}

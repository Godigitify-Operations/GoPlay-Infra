"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  HiCheck,
  HiOutlineArrowDownTray,
  HiOutlineArrowRight,
  HiOutlineArrowUpRight,
  HiOutlineCalendarDays,
  HiOutlineFunnel,
  HiOutlineMagnifyingGlass,
  HiOutlineSquares2X2,
  HiOutlineXMark,
} from "react-icons/hi2";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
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
import { EnquiriesFollowUpsCard } from "@/features/admin-enquiries/components/enquiries-followups-card";
import { EnquiriesKpiRow } from "@/features/admin-enquiries/components/enquiries-kpi-row";
import { EnquiriesPipelineCard } from "@/features/admin-enquiries/components/enquiries-pipeline-card";
import type {
  AdminEnquiry,
  EnquiriesSummary,
} from "@/features/admin-enquiries/types";
import { StatusBadge } from "@/features/admin-shared/components/status-badge";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { SmallTriangleIcon } from "@/features/dashboard/components/small-triangle-icon";
import { TablePagination } from "@/features/dashboard/components/table-pagination";
import type { EnquiryStatus } from "@/features/dashboard/types";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface EnquiriesViewProps {
  enquiries: AdminEnquiry[];
  summary: EnquiriesSummary;
}

const PAGE_SIZE = 8;

const STATUS_OPTIONS: EnquiryStatus[] = [
  "new",
  "contacted",
  "site_visit",
  "quoted",
  "won",
  "lost",
];

const SERVICE_OPTIONS = [
  "Sports surface or court",
  "Playground",
  "Outdoor gym",
  "Furniture",
] as const;

type ServiceFilter = (typeof SERVICE_OPTIONS)[number] | "all";

function getServiceCategory(sport: string): (typeof SERVICE_OPTIONS)[number] {
  const lower = sport.toLowerCase();
  if (lower.includes("play")) return "Playground";
  if (lower.includes("gym")) return "Outdoor gym";
  if (lower.includes("furniture") || lower.includes("bench")) return "Furniture";
  return "Sports surface or court";
}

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

function escapeCsvValue(value: string): string {
  const safe = value.replaceAll('"', '""');
  return `"${safe}"`;
}

export function EnquiriesView({ enquiries, summary }: EnquiriesViewProps) {
  const copy = adminCopy.enquiries;
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | "all">(
    "all",
  );
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>("all");
  const [followUpsOnly, setFollowUpsOnly] = useState(false);
  const [page, setPage] = useState(1);

  const serviceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const option of SERVICE_OPTIONS) {
      counts[option] = 0;
    }
    for (const item of enquiries) {
      const cat = getServiceCategory(item.sport);
      counts[cat] = (counts[cat] ?? 0) + 1;
    }
    return counts;
  }, [enquiries]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: enquiries.length };
    for (const status of STATUS_OPTIONS) {
      counts[status] = 0;
    }
    for (const item of enquiries) {
      counts[item.status] = (counts[item.status] ?? 0) + 1;
    }
    return counts;
  }, [enquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (
        serviceFilter !== "all" &&
        getServiceCategory(item.sport) !== serviceFilter
      ) {
        return false;
      }
      if (followUpsOnly && !item.followUpDate) return false;
      if (!q) return true;
      return (
        item.enquiryNo.toLowerCase().includes(q) ||
        item.contactName.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.sport.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q)
      );
    });
  }, [enquiries, search, statusFilter, serviceFilter, followUpsOnly]);

  const dropdownFilterCount =
    (serviceFilter !== "all" ? 1 : 0) + (followUpsOnly ? 1 : 0);

  const hasFilters =
    search.trim().length > 0 ||
    statusFilter !== "all" ||
    dropdownFilterCount > 0;

  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)),
  );
  const paginatedItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function handleResetDropdownFilters() {
    setServiceFilter("all");
    setFollowUpsOnly(false);
    setPage(1);
  }

  function handleResetFilters() {
    setSearch("");
    setStatusFilter("all");
    handleResetDropdownFilters();
  }

  function handleExportCsv() {
    const headers = [
      "Enquiry No",
      "Contact",
      "Organization",
      "Phone",
      "Email",
      "Location",
      "Sport / Need",
      "Setting",
      "Site Size",
      "Budget",
      "Timeline",
      "Status",
      "Follow-up Date",
      "Received",
    ];
    const rows = filtered.map((item) => [
      item.enquiryNo,
      item.contactName,
      item.organization ?? "",
      item.phone,
      item.email,
      item.location,
      item.sport,
      item.setting,
      item.siteSize,
      item.budget,
      item.timeline,
      adminCopy.statuses.enquiry[item.status] ?? item.status,
      item.followUpDate ?? "",
      item.createdAt,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsvValue(String(cell))).join(","))
      .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "goplay-enquiries.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showStatusToast({
      title: copy.exportSuccess,
      icon: HiOutlineArrowDownTray,
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {copy.title}
          </h1>
          <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={routes.admin.dashboard}
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card pl-1.5 pr-3.5 text-sm font-medium text-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <HiOutlineSquares2X2 className="size-3.5" />
            </span>
            <span>{copy.backToDashboard}</span>
            <HiOutlineArrowUpRight className="size-3.5 text-muted-foreground/70 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="group inline-flex h-10 items-center gap-2 rounded-full bg-sidebar pl-1.5 pr-3.5 text-sm font-semibold text-sidebar-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:bg-sidebar-accent hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:pointer-events-none disabled:opacity-50"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-sidebar-foreground/15 text-sidebar-foreground">
              <HiOutlineArrowDownTray className="size-3.5" />
            </span>
            <span>{copy.exportCsv}</span>
          </button>
        </div>
      </div>

      <EnquiriesKpiRow summary={summary} />

      <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
        <CardContent className="flex flex-col gap-4 px-0 py-0">
          {/* Status filter pills */}
          <div className="flex flex-wrap items-center gap-2 border-b border-border/60 px-5 pb-4 pt-0">
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setPage(1);
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                statusFilter === "all"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <span>{copy.allStatuses}</span>
              <span className="tabular-nums opacity-80">
                {statusCounts.all ?? 0}
              </span>
            </button>

            {STATUS_OPTIONS.map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                  }}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <span>{adminCopy.statuses.enquiry[status] ?? status}</span>
                  <span className="tabular-nums opacity-80">
                    {statusCounts[status] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & filter controls */}
          <div className="flex flex-col gap-3 px-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={copy.searchPlaceholder}
                className="h-9 rounded-full pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    "group inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium shadow-xs transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25",
                    dropdownFilterCount > 0
                      ? "border-primary/40 bg-primary/8 text-primary hover:bg-primary/12"
                      : "border-border/80 bg-card text-foreground hover:border-primary/40 hover:bg-muted/50",
                  )}
                >
                  <HiOutlineFunnel className="size-3.5" />
                  <span>{copy.filterButton}</span>
                  {dropdownFilterCount > 0 ? (
                    <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold tabular-nums text-primary-foreground">
                      {dropdownFilterCount}
                    </span>
                  ) : null}
                  <SmallTriangleIcon className="group-aria-expanded:rotate-180" />
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="w-60 rounded-2xl border border-border/70 bg-popover p-2 shadow-lg"
                >
                  <div className="flex items-center justify-between px-2 pb-1.5 pt-0.5">
                    <span className="text-xs font-semibold text-foreground">
                      {copy.filterSections.service}
                    </span>
                    {dropdownFilterCount > 0 ? (
                      <button
                        type="button"
                        onClick={handleResetDropdownFilters}
                        className="text-[11px] font-medium text-primary transition-opacity hover:opacity-80"
                      >
                        {copy.resetFilters}
                      </button>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setServiceFilter("all");
                        setPage(1);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors",
                        serviceFilter === "all"
                          ? "bg-primary/10 font-semibold text-primary"
                          : "font-medium text-foreground hover:bg-muted/70",
                      )}
                    >
                      <span>{copy.allServices}</span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="text-[11px] tabular-nums text-muted-foreground">
                          {enquiries.length}
                        </span>
                        {serviceFilter === "all" ? (
                          <HiCheck className="size-3.5 text-primary" />
                        ) : null}
                      </span>
                    </button>

                    {SERVICE_OPTIONS.map((service) => {
                      const active = serviceFilter === service;
                      return (
                        <button
                          key={service}
                          type="button"
                          onClick={() => {
                            setServiceFilter(active ? "all" : service);
                            setPage(1);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors",
                            active
                              ? "bg-primary/10 font-semibold text-primary"
                              : "font-medium text-foreground hover:bg-muted/70",
                          )}
                        >
                          <span className="truncate pr-2">{service}</span>
                          <span className="inline-flex shrink-0 items-center gap-1.5">
                            <span className="text-[11px] tabular-nums text-muted-foreground">
                              {serviceCounts[service] ?? 0}
                            </span>
                            {active ? (
                              <HiCheck className="size-3.5 text-primary" />
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="my-1.5 h-px bg-border/60" aria-hidden="true" />

                  <button
                    type="button"
                    onClick={() => {
                      setFollowUpsOnly((prev) => !prev);
                      setPage(1);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors",
                      followUpsOnly
                        ? "bg-primary/10 text-primary"
                        : "text-foreground hover:bg-muted/70",
                    )}
                  >
                    <span className="inline-flex items-center gap-2">
                      <HiOutlineCalendarDays className="size-3.5" />
                      <span>{copy.followUpsOnly}</span>
                    </span>
                    <span
                      className={cn(
                        "flex size-4 items-center justify-center rounded-full border transition-colors",
                        followUpsOnly
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background",
                      )}
                    >
                      {followUpsOnly ? <HiCheck className="size-2.5" /> : null}
                    </span>
                  </button>
                </DropdownMenuContent>
              </DropdownMenu>

              {serviceFilter !== "all" ? (
                <button
                  type="button"
                  onClick={() => {
                    setServiceFilter("all");
                    setPage(1);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/8 px-3 text-[11px] font-medium text-primary transition-colors hover:bg-primary/15"
                >
                  <span>{serviceFilter}</span>
                  <HiOutlineXMark className="size-3" />
                </button>
              ) : null}

              {followUpsOnly ? (
                <button
                  type="button"
                  onClick={() => {
                    setFollowUpsOnly(false);
                    setPage(1);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/8 px-3 text-[11px] font-medium text-primary transition-colors hover:bg-primary/15"
                >
                  <span>{copy.followUpsOnly}</span>
                  <HiOutlineXMark className="size-3" />
                </button>
              ) : null}

              {hasFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="h-9 rounded-full px-3 text-xs text-muted-foreground hover:text-foreground"
                >
                  <HiOutlineXMark className="size-3.5" />
                  <span>{copy.clearFilters}</span>
                </Button>
              ) : null}
            </div>
          </div>

          {/* Data table */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-5 py-16 text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <HiOutlineMagnifyingGlass className="size-4" />
              </span>
              <p className="text-sm font-semibold text-foreground">
                {copy.emptyTitle}
              </p>
              <p className="text-xs text-muted-foreground">
                {copy.emptyDescription}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto pb-4">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5">{copy.columns.enquiryNo}</TableHead>
                    <TableHead>{copy.columns.contact}</TableHead>
                    <TableHead>{copy.columns.sport}</TableHead>
                    <TableHead>{copy.columns.budget}</TableHead>
                    <TableHead>{copy.columns.status}</TableHead>
                    <TableHead>{copy.columns.followUp}</TableHead>
                    <TableHead>{copy.columns.received}</TableHead>
                    <TableHead className="pr-5 text-right">
                      {copy.columns.actions}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedItems.map((item) => {
                    const stage = STAGE_INDEX[item.status] ?? 0;
                    return (
                      <TableRow key={item.id} className="group hover:bg-muted/35">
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
                            <div className="flex min-w-0 flex-col">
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
                        <TableCell className="whitespace-nowrap text-xs font-medium tabular-nums text-foreground">
                          {item.budget}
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
                        <TableCell className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                          {item.followUpDate ? (
                            <span className="inline-flex items-center gap-1.5 text-foreground">
                              <HiOutlineCalendarDays className="size-3.5 text-primary" />
                              {formatShortDate(item.followUpDate)}
                            </span>
                          ) : (
                            <span>{copy.noFollowUp}</span>
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                          {formatShortDate(item.createdAt)}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <Link
                            href={routes.admin.enquiryDetail(item.id)}
                            aria-label={`${copy.viewDetails}: ${item.enquiryNo}`}
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "sm" }),
                              "h-8 rounded-full px-3 text-xs",
                            )}
                          >
                            <HiOutlineArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              <TablePagination
                page={currentPage}
                pageSize={PAGE_SIZE}
                totalItems={filtered.length}
                onPageChange={setPage}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <EnquiriesPipelineCard
            enquiries={enquiries}
            activeStatus={statusFilter}
            onSelectStatus={(nextStatus) => {
              setStatusFilter(nextStatus);
              setPage(1);
            }}
          />
        </div>
        <EnquiriesFollowUpsCard enquiries={enquiries} />
      </div>
    </div>
  );
}

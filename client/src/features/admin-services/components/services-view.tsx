"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  HiOutlineArrowDownTray,
  HiOutlineArrowUpRight,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineFolderOpen,
  HiOutlineMagnifyingGlass,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineSparkles,
  HiOutlineSquares2X2,
  HiOutlineTableCells,
  HiOutlineXMark,
} from "react-icons/hi2";
import { LuGripVertical } from "react-icons/lu";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { serviceStatusTones } from "@/config/admin";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { ServicesGroupsCard } from "@/features/admin-services/components/services-groups-card";
import { ServicesKpiRow } from "@/features/admin-services/components/services-kpi-row";
import { computeServicesSummary } from "@/features/admin-services/queries";
import type {
  AdminService,
  ServiceGroupInfo,
  ServiceStatus,
} from "@/features/admin-services/types";
import { StatusBadge } from "@/features/admin-shared/components/status-badge";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { TablePagination } from "@/features/dashboard/components/table-pagination";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ServicesViewProps {
  initialServices: AdminService[];
  groups: ServiceGroupInfo[];
}

const PAGE_SIZE = 10;
const STATUS_OPTIONS: ServiceStatus[] = ["published", "draft", "hidden"];

function escapeCsvValue(value: string): string {
  const safe = value.replaceAll('"', '""');
  return `"${safe}"`;
}

export function ServicesView({ initialServices, groups }: ServicesViewProps) {
  const copy = adminCopy.services;
  const [services, setServices] = useState<AdminService[]>(initialServices);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<ServiceStatus | "all">(
    "all",
  );
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [page, setPage] = useState(1);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const summary = useMemo(() => computeServicesSummary(services), [services]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: services.length };
    for (const s of STATUS_OPTIONS) counts[s] = 0;
    for (const item of services) {
      counts[item.status] = (counts[item.status] ?? 0) + 1;
    }
    return counts;
  }, [services]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((item) => {
      if (groupFilter !== "all" && item.groupSlug !== groupFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.groupName.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [services, search, groupFilter, statusFilter]);

  const hasFilters =
    search.trim().length > 0 ||
    groupFilter !== "all" ||
    statusFilter !== "all";

  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)),
  );
  const paginatedItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function handleToggleVisibility(service: AdminService) {
    const nextStatus: ServiceStatus =
      service.status === "published" ? "hidden" : "published";
    setServices((prev) =>
      prev.map((item) =>
        item.id === service.id
          ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
          : item,
      ),
    );
    showStatusToast({
      title: nextStatus === "published" ? copy.shownToast : copy.hiddenToast,
      icon: nextStatus === "published" ? HiOutlineEye : HiOutlineEyeSlash,
    });
  }

  function handleDropReorder(sourceId: string, targetId: string) {
    if (!sourceId || !targetId || sourceId === targetId) return;
    setServices((prev) => {
      const sourceIdx = prev.findIndex((item) => item.id === sourceId);
      const targetIdx = prev.findIndex((item) => item.id === targetId);
      if (sourceIdx === -1 || targetIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(sourceIdx, 1);
      if (!moved) return prev;
      next.splice(targetIdx, 0, moved);
      return next.map((item, i) => ({ ...item, sortOrder: i + 1 }));
    });
    showStatusToast({
      id: "service-reorder",
      title: copy.reorderedToast,
      icon: LuGripVertical,
    });
  }

  function handleResetFilters() {
    setSearch("");
    setGroupFilter("all");
    setStatusFilter("all");
    setPage(1);
  }

  function handleExportCsv() {
    const headers = [
      "Order",
      "Name",
      "Slug",
      "Group",
      "Status",
      "Featured",
      "Summary",
      "Updated",
    ];
    const rows = filtered.map((item) => [
      item.sortOrder,
      item.name,
      item.slug,
      item.groupName,
      adminCopy.statuses.service[item.status] ?? item.status,
      item.featured ? "Yes" : "No",
      item.summary,
      item.updatedAt,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsvValue(String(cell))).join(","))
      .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "goplay-services.csv";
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
      {/* Header */}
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
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card pr-3.5 pl-1.5 text-sm font-medium text-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:outline-none"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <HiOutlineSquares2X2 className="size-3.5" />
            </span>
            <span>{copy.backToDashboard}</span>
          </Link>

          <Link
            href={routes.admin.catalogueCategories}
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card pr-3.5 pl-1.5 text-sm font-medium text-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:outline-none"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
              <HiOutlineFolderOpen className="size-3.5" />
            </span>
            <span>{copy.viewCategories}</span>
          </Link>

          <button
            type="button"
            onClick={handleExportCsv}
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card pr-3.5 pl-1.5 text-sm font-medium text-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:outline-none"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
              <HiOutlineArrowDownTray className="size-3.5" />
            </span>
            <span>{copy.exportCsv}</span>
          </button>

          <Link
            href={routes.admin.catalogueServiceNew}
            className="group inline-flex h-10 items-center gap-2 rounded-full bg-primary pr-4 pl-1.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:outline-none"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary-foreground/15">
              <HiOutlinePlus className="size-4" />
            </span>
            <span>{copy.addService}</span>
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <ServicesKpiRow summary={summary} />

      {/* Main card */}
      <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
        <CardContent className="flex flex-col gap-4 px-5 py-5">
          {/* Group quick filter tiles */}
          <ServicesGroupsCard
            groups={groups}
            services={services}
            activeGroup={groupFilter}
            onSelectGroup={(slug) => {
              setGroupFilter(slug);
              setPage(1);
            }}
          />

          {/* Toolbar */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <HiOutlineMagnifyingGlass className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={copy.searchPlaceholder}
                className="h-10 rounded-full border-border/70 bg-background pr-4 pl-10 shadow-none focus-visible:ring-primary/30"
              />
            </div>

            <div className="flex items-center rounded-full border border-border/70 bg-muted/50 p-1">
              <button
                type="button"
                aria-label={copy.viewTable}
                title={copy.viewTable}
                onClick={() => setViewMode("table")}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full transition-colors",
                  viewMode === "table"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <HiOutlineTableCells className="size-4" />
              </button>
              <button
                type="button"
                aria-label={copy.viewGrid}
                title={copy.viewGrid}
                onClick={() => setViewMode("grid")}
                className={cn(
                  "flex size-8 items-center justify-center rounded-full transition-colors",
                  viewMode === "grid"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <HiOutlineSquares2X2 className="size-4" />
              </button>
            </div>
          </div>

          {/* Status filter pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {(["all", ...STATUS_OPTIONS] as const).map((status) => {
                const isActive = statusFilter === status;
                const label =
                  status === "all"
                    ? copy.allStatuses
                    : (adminCopy.statuses.service[status] ?? status);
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
                      isActive
                        ? "bg-sidebar text-sidebar-foreground shadow-xs"
                        : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span>{label}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                        isActive
                          ? "bg-sidebar-foreground/15 text-sidebar-foreground"
                          : "bg-background text-foreground",
                      )}
                    >
                      {statusCounts[status] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>

            {hasFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <HiOutlineXMark className="size-3.5" />
                <span>{copy.clearFilters}</span>
              </button>
            ) : null}
          </div>

          {/* Empty state */}
          {paginatedItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <HiOutlineMagnifyingGlass className="size-6" />
              </span>
              <div className="space-y-1">
                <p className="text-base font-semibold text-foreground">
                  {copy.emptyTitle}
                </p>
                <p className="text-sm text-muted-foreground">
                  {copy.emptyDescription}
                </p>
              </div>
              {hasFilters ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResetFilters}
                  className="rounded-full"
                >
                  {copy.clearFilters}
                </Button>
              ) : null}
            </div>
          ) : viewMode === "table" ? (
            <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/60 bg-muted/45 hover:bg-muted/45">
                      <TableHead className="w-[84px] pl-5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.order}
                      </TableHead>
                      <TableHead className="min-w-[280px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.service}
                      </TableHead>
                      <TableHead className="w-[180px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.group}
                      </TableHead>
                      <TableHead className="w-[120px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.status}
                      </TableHead>
                      <TableHead className="w-[110px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.updated}
                      </TableHead>
                      <TableHead className="w-[170px] pr-5 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.actions}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedItems.map((service) => {
                      const isPublished = service.status === "published";
                      const isDragging = draggedId === service.id;
                      const isDragOver =
                        dragOverId === service.id &&
                        draggedId !== null &&
                        draggedId !== service.id;

                      return (
                        <TableRow
                          key={service.id}
                          draggable={!hasFilters}
                          onDragStart={(e) => {
                            if (hasFilters) return;
                            setDraggedId(service.id);
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData("text/plain", service.id);
                          }}
                          onDragOver={(e) => {
                            if (hasFilters || !draggedId) return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "move";
                            if (dragOverId !== service.id) {
                              setDragOverId(service.id);
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverId === service.id) {
                              setDragOverId(null);
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const sourceId =
                              draggedId || e.dataTransfer.getData("text/plain");
                            handleDropReorder(sourceId, service.id);
                            setDraggedId(null);
                            setDragOverId(null);
                          }}
                          onDragEnd={() => {
                            setDraggedId(null);
                            setDragOverId(null);
                          }}
                          className={cn(
                            "group border-border/50 transition-all hover:bg-primary/[0.035]",
                            isDragging && "opacity-45",
                            isDragOver &&
                              "bg-primary/10 ring-2 ring-primary/40 ring-inset",
                          )}
                        >
                          <TableCell className="py-3.5 pl-5">
                            <div
                              title={
                                hasFilters
                                  ? copy.clearFilters
                                  : copy.dragToReorder
                              }
                              aria-label={`${copy.columns.order} ${service.sortOrder}: ${service.name}`}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 py-1.5 pr-2.5 pl-2 transition-colors",
                                hasFilters
                                  ? "cursor-not-allowed opacity-50"
                                  : "cursor-grab hover:border-primary/40 hover:bg-primary/5 active:cursor-grabbing",
                              )}
                            >
                              <LuGripVertical className="size-3.5 text-muted-foreground transition-colors group-hover:text-primary" />
                              <span className="min-w-[18px] text-center text-xs font-semibold text-foreground tabular-nums">
                                {String(service.sortOrder).padStart(2, "0")}
                              </span>
                            </div>
                          </TableCell>

                          <TableCell className="py-3.5">
                            <Link
                              href={routes.admin.catalogueServiceDetail(
                                service.id,
                              )}
                              className="flex items-center gap-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                            >
                              <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted shadow-xs">
                                <Image
                                  src={service.image}
                                  alt={service.name}
                                  fill
                                  sizes="48px"
                                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                              </div>
                              <div className="flex min-w-0 flex-col gap-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                                    {service.name}
                                  </span>
                                  {service.featured ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                                      <HiOutlineSparkles className="size-2.5" />
                                      {copy.featuredBadge}
                                    </span>
                                  ) : null}
                                </div>
                                <p className="line-clamp-1 text-xs text-muted-foreground">
                                  {service.summary}
                                </p>
                              </div>
                            </Link>
                          </TableCell>

                          <TableCell className="py-3.5">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-0.5 text-xs font-medium text-foreground shadow-2xs">
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-primary/70"
                              />
                              <span className="truncate">{service.groupName}</span>
                            </span>
                          </TableCell>

                          <TableCell className="py-3.5">
                            <StatusBadge
                              label={
                                adminCopy.statuses.service[service.status] ??
                                service.status
                              }
                              tone={
                                serviceStatusTones[service.status] ?? "neutral"
                              }
                            />
                          </TableCell>

                          <TableCell className="py-3.5 text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                            {formatShortDate(service.updatedAt)}
                          </TableCell>

                          <TableCell className="py-3.5 pr-5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleVisibility(service)}
                                title={
                                  isPublished
                                    ? copy.hideAction
                                    : copy.showAction
                                }
                                aria-label={`${isPublished ? copy.hideAction : copy.showAction} ${service.name}`}
                                className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                              >
                                {isPublished ? (
                                  <HiOutlineEyeSlash className="size-3.5" />
                                ) : (
                                  <HiOutlineEye className="size-3.5" />
                                )}
                              </button>

                              <Link
                                href={routes.public.service(service.slug)}
                                target="_blank"
                                rel="noreferrer"
                                title={copy.viewPublic}
                                aria-label={`${copy.viewPublic} ${service.name}`}
                                className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                              >
                                <HiOutlineArrowUpRight className="size-3.5" />
                              </Link>

                              <Link
                                href={routes.admin.catalogueServiceEdit(
                                  service.id,
                                )}
                                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary/10 px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                              >
                                <HiOutlinePencilSquare className="size-3.5" />
                                <span>{copy.editAction}</span>
                              </Link>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {paginatedItems.map((service) => {
                const isPublished = service.status === "published";

                return (
                  <div
                    key={service.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    <Link
                      href={routes.admin.catalogueServiceDetail(service.id)}
                      className="relative block h-40 w-full overflow-hidden bg-muted text-left"
                    >
                      <Image
                        src={service.image}
                        alt={service.name}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 inline-flex max-w-[calc(100%-4.5rem)] items-center rounded-full bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-xs backdrop-blur-xs">
                        <span className="truncate">{service.groupName}</span>
                      </span>
                      <span className="absolute top-3 right-3 rounded-full bg-sidebar/85 px-2 py-0.5 text-[11px] font-semibold text-sidebar-foreground tabular-nums backdrop-blur-xs">
                        #{String(service.sortOrder).padStart(2, "0")}
                      </span>
                    </Link>

                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate text-base leading-snug font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                            {service.name}
                          </h3>
                          {service.featured ? (
                            <HiOutlineSparkles className="size-4 shrink-0 text-primary" />
                          ) : null}
                        </div>
                        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          {service.summary}
                        </p>
                      </div>

                      <div className="mt-auto flex items-center justify-between border-t border-border/50 pt-3">
                        <StatusBadge
                          label={
                            adminCopy.statuses.service[service.status] ??
                            service.status
                          }
                          tone={serviceStatusTones[service.status] ?? "neutral"}
                        />

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleVisibility(service)}
                            title={
                              isPublished ? copy.hideAction : copy.showAction
                            }
                            aria-label={`${isPublished ? copy.hideAction : copy.showAction} ${service.name}`}
                            className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                          >
                            {isPublished ? (
                              <HiOutlineEyeSlash className="size-3.5" />
                            ) : (
                              <HiOutlineEye className="size-3.5" />
                            )}
                          </button>

                          <Link
                            href={routes.admin.catalogueServiceEdit(service.id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                          >
                            <HiOutlinePencilSquare className="size-3.5" />
                            <span>{copy.editAction}</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {filtered.length > PAGE_SIZE ? (
            <div className="border-t border-border/50 pt-3">
              <TablePagination
                totalItems={filtered.length}
                pageSize={PAGE_SIZE}
                page={currentPage}
                onPageChange={setPage}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

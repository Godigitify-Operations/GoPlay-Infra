"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  HiCheck,
  HiOutlineArrowUpRight,
  HiOutlineClipboardDocument,
  HiOutlineCloudArrowUp,
  HiOutlineFunnel,
  HiOutlineMagnifyingGlass,
  HiOutlineSparkles,
  HiOutlineSquares2X2,
  HiOutlineTableCells,
  HiOutlineTrash,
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
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { MediaKpiRow } from "@/features/admin-media/components/media-kpi-row";
import type {
  MediaFileKind,
  MediaFolderInfo,
  MediaFolderKey,
  MediaItem,
} from "@/features/admin-media/types";
import {
  computeMediaSummary,
  formatBytes,
} from "@/features/admin-media/utils";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { SmallTriangleIcon } from "@/features/dashboard/components/small-triangle-icon";
import { TablePagination } from "@/features/dashboard/components/table-pagination";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface MediaViewProps {
  initialItems: MediaItem[];
  folders: MediaFolderInfo[];
}

const PAGE_SIZE = 20;

export function MediaView({ initialItems, folders }: MediaViewProps) {
  const copy = adminCopy.media;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [kindFilter, setKindFilter] = useState<MediaFileKind | "all">("all");
  const [carouselOnly, setCarouselOnly] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [page, setPage] = useState(1);
  const [isDragActive, setIsDragActive] = useState(false);

  const summary = useMemo(() => computeMediaSummary(items), [items]);

  const folderCounts = useMemo(() => {
    const counts: Record<string, number> = { all: items.length };
    for (const folder of folders) counts[folder.key] = 0;
    for (const item of items) {
      counts[item.folder] = (counts[item.folder] ?? 0) + 1;
    }
    return counts;
  }, [items, folders]);

  const kindCounts = useMemo(() => {
    let photo = 0;
    let vector = 0;
    let carousel = 0;
    for (const item of items) {
      if (item.kind === "photo") photo += 1;
      else vector += 1;
      if (item.inCarousel) carousel += 1;
    }
    return { all: items.length, photo, vector, carousel };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (folderFilter !== "all" && item.folder !== folderFilter) return false;
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (carouselOnly && !item.inCarousel) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.folderLabel.toLowerCase().includes(q) ||
        item.ext.toLowerCase().includes(q)
      );
    });
  }, [items, search, folderFilter, kindFilter, carouselOnly]);

  const activeFolderLabel =
    folderFilter === "all"
      ? copy.allFolders
      : (folders.find((f) => f.key === folderFilter)?.label ?? folderFilter);

  const dropdownFilterCount =
    (folderFilter !== "all" ? 1 : 0) + (carouselOnly ? 1 : 0);

  const hasFilters =
    search.trim().length > 0 ||
    folderFilter !== "all" ||
    kindFilter !== "all" ||
    carouselOnly;

  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)),
  );
  const paginatedItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function handleFilesAdded(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const now = new Date().toISOString();
    const targetFolder: MediaFolderKey =
      folderFilter === "all" ? "catalogue" : (folderFilter as MediaFolderKey);
    const targetLabel =
      folders.find((f) => f.key === targetFolder)?.label ?? "Catalogue";
    const added: MediaItem[] = [];

    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith("image/")) continue;
      const isSvg =
        file.type === "image/svg+xml" ||
        file.name.toLowerCase().endsWith(".svg");
      const ext = file.name.includes(".")
        ? (file.name.split(".").pop()?.toUpperCase() ?? "IMG")
        : "IMG";

      added.push({
        id: `local-${Date.now()}-${file.name}`,
        name: file.name,
        url: URL.createObjectURL(file),
        folder: targetFolder,
        folderLabel: targetLabel,
        ext,
        kind: isSvg ? "vector" : "photo",
        sizeBytes: file.size,
        updatedAt: now,
        isLocalPreview: true,
        inCarousel: !isSvg && targetFolder === "home",
      });
    }

    if (added.length === 0) return;
    setItems((prev) => [...added, ...prev]);
    setPage(1);
    showStatusToast({
      title: copy.uploadedToast,
      description: `${added.length} ${copy.assetsSuffix} → ${targetLabel}`,
      icon: HiOutlineCloudArrowUp,
    });
  }

  function handleToggleCarousel(item: MediaItem) {
    const nextValue = !item.inCarousel;
    setItems((prev) =>
      prev.map((entry) =>
        entry.id === item.id ? { ...entry, inCarousel: nextValue } : entry,
      ),
    );
    showStatusToast({
      title: nextValue ? copy.carouselAddedToast : copy.carouselRemovedToast,
      description: item.name,
      icon: HiOutlineSparkles,
    });
  }

  async function handleCopyUrl(item: MediaItem) {
    try {
      await navigator.clipboard.writeText(item.url);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
    showStatusToast({
      title: copy.copiedToast,
      description: item.name,
      icon: HiOutlineClipboardDocument,
    });
  }

  function handleRemoveItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    showStatusToast({
      title: copy.deletedToast,
      icon: HiOutlineTrash,
    });
  }

  function handleResetDropdownFilters() {
    setFolderFilter("all");
    setCarouselOnly(false);
    setPage(1);
  }

  function handleResetFilters() {
    setSearch("");
    setKindFilter("all");
    handleResetDropdownFilters();
  }

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFilesAdded(e.target.files);
          e.target.value = "";
        }}
      />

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

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="group inline-flex h-10 items-center gap-2 rounded-full bg-primary pr-4 pl-1.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:outline-none"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary-foreground/15">
              <HiOutlineCloudArrowUp className="size-4" />
            </span>
            <span>{copy.uploadAction}</span>
          </button>
        </div>
      </div>

      {/* KPIs */}
      <MediaKpiRow summary={summary} />

      {/* Main card */}
      <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
        <CardContent className="flex flex-col gap-4 px-5 py-5">
          {/* Upload dropzone */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragActive(true);
            }}
            onDragLeave={() => setIsDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragActive(false);
              handleFilesAdded(e.dataTransfer.files);
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed px-6 py-5 text-center transition-colors",
              isDragActive
                ? "border-primary bg-primary/10"
                : "border-primary/25 bg-primary/[0.03] hover:border-primary/45 hover:bg-primary/[0.06]",
            )}
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <HiOutlineCloudArrowUp className="size-5" />
            </span>
            <p className="text-sm font-semibold text-foreground">
              {copy.dropTitle}
            </p>
            <p className="text-xs text-muted-foreground">
              {copy.dropDescription}
            </p>
          </div>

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

            <div className="flex flex-wrap items-center gap-2">
              {/* Folder & display filter dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-10 gap-2 rounded-full border-border/70 px-4 text-sm font-medium",
                    dropdownFilterCount > 0 &&
                      "border-primary/40 bg-primary/8 text-primary",
                  )}
                >
                  <HiOutlineFunnel className="size-4" />
                  <span>
                    {folderFilter !== "all"
                      ? activeFolderLabel
                      : copy.filterButton}
                  </span>
                  {dropdownFilterCount > 0 ? (
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                      {dropdownFilterCount}
                    </span>
                  ) : null}
                  <SmallTriangleIcon className="size-2.5 opacity-70" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-64 rounded-2xl border-border/70 p-3 shadow-lg"
                >
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-foreground">
                      {copy.filterTitle}
                    </span>
                    {dropdownFilterCount > 0 ? (
                      <button
                        type="button"
                        onClick={handleResetDropdownFilters}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        {copy.resetFilters}
                      </button>
                    ) : null}
                  </div>

                  <p className="mb-1 px-2 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {copy.folderFilterLabel}
                  </p>
                  <div className="space-y-0.5">
                    {[
                      { key: "all", label: copy.allFolders },
                      ...folders.map((f) => ({ key: f.key, label: f.label })),
                    ].map((opt) => {
                      const active = folderFilter === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => {
                            setFolderFilter(opt.key);
                            setPage(1);
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors",
                            active
                              ? "bg-primary/10 font-medium text-primary"
                              : "text-foreground hover:bg-muted/70",
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <span>{opt.label}</span>
                            <span className="text-xs text-muted-foreground tabular-nums">
                              {folderCounts[opt.key] ?? 0}
                            </span>
                          </span>
                          {active ? (
                            <HiCheck className="size-4 text-primary" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  <div className="my-2 h-px bg-border/60" />

                  <button
                    type="button"
                    onClick={() => {
                      setCarouselOnly((v) => !v);
                      setPage(1);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors",
                      carouselOnly
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-foreground hover:bg-muted/70",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <HiOutlineSparkles className="size-4" />
                      <span>{copy.carouselOnly}</span>
                    </span>
                    {carouselOnly ? (
                      <HiCheck className="size-4 text-primary" />
                    ) : null}
                  </button>
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="flex items-center rounded-full border border-border/70 bg-muted/50 p-1">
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
              </div>
            </div>
          </div>

          {/* File type & carousel filter pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { key: "all", label: copy.allTypes },
                  { key: "photo", label: "Photos" },
                  { key: "vector", label: "SVG Vectors" },
                ] as const
              ).map((pill) => {
                const isActive = kindFilter === pill.key && !carouselOnly;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => {
                      setKindFilter(pill.key);
                      setCarouselOnly(false);
                      setPage(1);
                    }}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar text-sidebar-foreground shadow-xs"
                        : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <span>{pill.label}</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                        isActive
                          ? "bg-sidebar-foreground/15 text-sidebar-foreground"
                          : "bg-background text-foreground",
                      )}
                    >
                      {kindCounts[pill.key]}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setCarouselOnly((v) => !v);
                  setPage(1);
                }}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  carouselOnly
                    ? "bg-sidebar text-sidebar-foreground shadow-xs"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <HiOutlineSparkles className="size-3.5" />
                <span>{copy.carouselBadge}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                    carouselOnly
                      ? "bg-sidebar-foreground/15 text-sidebar-foreground"
                      : "bg-background text-foreground",
                  )}
                >
                  {kindCounts.carousel}
                </span>
              </button>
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
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {paginatedItems.map((item) => (
                <div
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-muted/60">
                    <Image
                      src={item.url}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      unoptimized={item.kind === "vector" || item.isLocalPreview}
                      className={cn(
                        "transition-transform duration-300 group-hover:scale-105",
                        item.kind === "vector"
                          ? "object-contain p-5"
                          : "object-cover",
                      )}
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-card/90 px-2 py-0.5 text-[10px] font-semibold text-foreground shadow-xs backdrop-blur-xs">
                      {item.ext}
                    </span>
                    {item.inCarousel ? (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground shadow-xs">
                        <HiOutlineSparkles className="size-2.5" />
                        {copy.carouselBadge}
                      </span>
                    ) : item.isLocalPreview ? (
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-status-warning px-2 py-0.5 text-[10px] font-semibold text-status-warning-foreground">
                        Preview
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-3">
                    <div className="min-w-0">
                      <p
                        title={item.name}
                        className="truncate text-xs font-semibold text-foreground"
                      >
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                        {item.folderLabel} · {formatBytes(item.sizeBytes)}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-1.5 border-t border-border/50 pt-2">
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(item)}
                        title={copy.copyUrl}
                        className="inline-flex h-7 items-center gap-1 rounded-full bg-primary/10 px-2.5 text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                      >
                        <HiOutlineClipboardDocument className="size-3" />
                        <span>Copy</span>
                      </button>

                      <div className="flex items-center gap-1">
                        {item.kind === "photo" ? (
                          <button
                            type="button"
                            onClick={() => handleToggleCarousel(item)}
                            title={
                              item.inCarousel
                                ? copy.carouselRemove
                                : copy.carouselAdd
                            }
                            aria-label={`${item.inCarousel ? copy.carouselRemove : copy.carouselAdd} ${item.name}`}
                            aria-pressed={Boolean(item.inCarousel)}
                            className={cn(
                              "inline-flex size-7 items-center justify-center rounded-full border transition-colors",
                              item.inCarousel
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border/70 bg-background text-muted-foreground hover:border-primary/40 hover:text-primary",
                            )}
                          >
                            <HiOutlineSparkles className="size-3" />
                          </button>
                        ) : null}
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          title={copy.openPreview}
                          aria-label={`${copy.openPreview} ${item.name}`}
                          className="inline-flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                        >
                          <HiOutlineArrowUpRight className="size-3" />
                        </a>
                        {item.isLocalPreview ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            title={copy.deleteAction}
                            aria-label={`${copy.deleteAction} ${item.name}`}
                            className="inline-flex size-7 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive"
                          >
                            <HiOutlineTrash className="size-3" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border/60 bg-card">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/60 bg-muted/45 hover:bg-muted/45">
                      <TableHead className="min-w-[280px] pl-5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.file}
                      </TableHead>
                      <TableHead className="w-[120px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.folder}
                      </TableHead>
                      <TableHead className="w-[90px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.type}
                      </TableHead>
                      <TableHead className="w-[100px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.size}
                      </TableHead>
                      <TableHead className="w-[110px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.updated}
                      </TableHead>
                      <TableHead className="w-[180px] pr-5 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.actions}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedItems.map((item) => (
                      <TableRow
                        key={item.id}
                        className="group border-border/50 transition-colors hover:bg-primary/[0.035]"
                      >
                        <TableCell className="py-3 pl-5">
                          <div className="flex items-center gap-3">
                            <div className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted/60">
                              <Image
                                src={item.url}
                                alt={item.name}
                                fill
                                sizes="44px"
                                unoptimized={
                                  item.kind === "vector" || item.isLocalPreview
                                }
                                className={
                                  item.kind === "vector"
                                    ? "object-contain p-1.5"
                                    : "object-cover"
                                }
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate text-sm font-semibold text-foreground">
                                  {item.name}
                                </p>
                                {item.inCarousel ? (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                                    <HiOutlineSparkles className="size-2.5" />
                                    {copy.carouselBadge}
                                  </span>
                                ) : null}
                              </div>
                              <p className="truncate font-mono text-[11px] text-muted-foreground">
                                {item.url}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-3">
                          <span className="inline-flex items-center rounded-full border border-border/70 bg-background px-2.5 py-0.5 text-xs font-medium text-foreground">
                            {item.folderLabel}
                          </span>
                        </TableCell>
                        <TableCell className="py-3 text-xs font-semibold text-muted-foreground">
                          {item.ext}
                        </TableCell>
                        <TableCell className="py-3 text-xs font-medium text-muted-foreground tabular-nums">
                          {formatBytes(item.sizeBytes)}
                        </TableCell>
                        <TableCell className="py-3 text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                          {formatShortDate(item.updatedAt)}
                        </TableCell>
                        <TableCell className="py-3 pr-5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopyUrl(item)}
                              title={copy.copyUrl}
                              className="inline-flex h-8 items-center gap-1 rounded-full bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                            >
                              <HiOutlineClipboardDocument className="size-3.5" />
                              <span>Copy</span>
                            </button>
                            {item.kind === "photo" ? (
                              <button
                                type="button"
                                onClick={() => handleToggleCarousel(item)}
                                title={
                                  item.inCarousel
                                    ? copy.carouselRemove
                                    : copy.carouselAdd
                                }
                                aria-label={`${item.inCarousel ? copy.carouselRemove : copy.carouselAdd} ${item.name}`}
                                aria-pressed={Boolean(item.inCarousel)}
                                className={cn(
                                  "inline-flex size-8 items-center justify-center rounded-full border transition-colors",
                                  item.inCarousel
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border/70 bg-background text-muted-foreground hover:border-primary/40 hover:text-primary",
                                )}
                              >
                                <HiOutlineSparkles className="size-3.5" />
                              </button>
                            ) : null}
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noreferrer"
                              title={copy.openPreview}
                              aria-label={`${copy.openPreview} ${item.name}`}
                              className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                            >
                              <HiOutlineArrowUpRight className="size-3.5" />
                            </a>
                            {item.isLocalPreview ? (
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.id)}
                                title={copy.deleteAction}
                                aria-label={`${copy.deleteAction} ${item.name}`}
                                className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:border-destructive/40 hover:text-destructive"
                              >
                                <HiOutlineTrash className="size-3.5" />
                              </button>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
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

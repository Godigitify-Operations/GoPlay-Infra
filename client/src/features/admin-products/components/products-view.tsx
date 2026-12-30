"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  HiCheck,
  HiOutlineArrowDownTray,
  HiOutlineArrowUpRight,
  HiOutlineCheckCircle,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineFunnel,
  HiOutlineMagnifyingGlass,
  HiOutlinePencil,
  HiOutlinePencilSquare,
  HiOutlinePhoto,
  HiOutlinePlus,
  HiOutlineSquares2X2,
  HiOutlineTableCells,
  HiOutlineXMark,
} from "react-icons/hi2";
import { LuGripVertical } from "react-icons/lu";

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
import { productStatusTones } from "@/config/admin";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import {
  reorderProductsAction,
  toggleProductVisibilityAction,
} from "@/features/admin-products/actions";
import { ProductsGroupsCard } from "@/features/admin-products/components/products-groups-card";
import { ProductsKpiRow } from "@/features/admin-products/components/products-kpi-row";
import {
  computeProductsSummary,
  hasCompleteSpecs,
} from "@/features/admin-products/lib/summary";
import type {
  AdminProduct,
  ProductCategoryInfo,
  ProductStatus,
} from "@/features/admin-products/types";
import { StatusBadge } from "@/features/admin-shared/components/status-badge";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { SmallTriangleIcon } from "@/features/dashboard/components/small-triangle-icon";
import { TablePagination } from "@/features/dashboard/components/table-pagination";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProductsViewProps {
  initialProducts: AdminProduct[];
  groups: ProductCategoryInfo[];
}

const PAGE_SIZE = 10;

const STATUS_OPTIONS: ProductStatus[] = ["published", "draft", "hidden"];

function escapeCsvValue(value: string): string {
  const safe = value.replaceAll('"', '""');
  return `"${safe}"`;
}

export function ProductsView({ initialProducts, groups }: ProductsViewProps) {
  const copy = adminCopy.products;
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "all">("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [hasDatasheetOnly, setHasDatasheetOnly] = useState(false);
  const [missingSpecsOnly, setMissingSpecsOnly] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [page, setPage] = useState(1);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const summary = useMemo(() => computeProductsSummary(products), [products]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    for (const s of STATUS_OPTIONS) counts[s] = 0;
    for (const item of products) {
      counts[item.status] = (counts[item.status] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((item) => {
      if (groupFilter !== "all" && item.categorySlug !== groupFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (featuredOnly && !item.featured) return false;
      if (hasDatasheetOnly && !item.datasheet) return false;
      if (missingSpecsOnly && hasCompleteSpecs(item.specs)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q) ||
        item.subCategory.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [
    products,
    search,
    groupFilter,
    statusFilter,
    featuredOnly,
    hasDatasheetOnly,
    missingSpecsOnly,
  ]);

  const dropdownFilterCount =
    (featuredOnly ? 1 : 0) +
    (hasDatasheetOnly ? 1 : 0) +
    (missingSpecsOnly ? 1 : 0);

  const hasFilters =
    search.trim().length > 0 ||
    groupFilter !== "all" ||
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
    setFeaturedOnly(false);
    setHasDatasheetOnly(false);
    setMissingSpecsOnly(false);
    setPage(1);
  }

  function handleResetFilters() {
    setSearch("");
    setGroupFilter("all");
    setStatusFilter("all");
    handleResetDropdownFilters();
  }

  async function handleToggleVisibility(product: AdminProduct) {
    const previousProducts = products;
    const nextStatus: ProductStatus =
      product.status === "published" ? "hidden" : "published";
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id
          ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
          : item,
      ),
    );
    const result = await toggleProductVisibilityAction(product.id, nextStatus);
    if (!result.ok) {
      setProducts(previousProducts);
      showStatusToast({
        title: result.error,
        icon: HiOutlineXMark,
      });
      return;
    }
    setProducts((prev) =>
      prev.map((item) => (item.id === result.data.id ? result.data : item)),
    );
    showStatusToast({
      title: nextStatus === "published" ? copy.shownToast : copy.hiddenToast,
      icon: nextStatus === "published" ? HiOutlineEye : HiOutlineEyeSlash,
    });
  }

  async function handleDropReorder(sourceId: string, targetId: string) {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const previousProducts = products;
    const sourceIdx = products.findIndex((item) => item.id === sourceId);
    const targetIdx = products.findIndex((item) => item.id === targetId);
    if (sourceIdx === -1 || targetIdx === -1) return;
    const next = [...products];
    const [moved] = next.splice(sourceIdx, 1);
    if (!moved) return;
    next.splice(targetIdx, 0, moved);
    const reordered = next.map((item, i) => ({ ...item, sortOrder: i + 1 }));
    setProducts(reordered);

    const result = await reorderProductsAction(reordered.map((item) => item.id));
    if (!result.ok) {
      setProducts(previousProducts);
      showStatusToast({
        title: result.error,
        icon: HiOutlineXMark,
      });
      return;
    }
    showStatusToast({
      id: "product-reorder",
      title: copy.reorderedToast,
      icon: LuGripVertical,
    });
  }

  function handleExportCsv() {
    const headers = [
      "Order",
      "Name",
      "Slug",
      "Category",
      "Sub-category",
      "Status",
      "Featured",
      "Specs Count",
      "FAQs Count",
      "Has Datasheet",
      "Summary",
      "Updated",
    ];
    const rows = filtered.map((item) => [
      item.sortOrder,
      item.name,
      item.slug,
      item.categoryName,
      item.subCategory,
      adminCopy.statuses.product[item.status] ?? item.status,
      item.featured ? "Yes" : "No",
      item.specs.length,
      item.faqs.length,
      item.datasheet ? "Yes" : "No",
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
    link.download = "goplay-products.csv";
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
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card pr-3.5 pl-1.5 text-sm font-medium text-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <HiOutlineSquares2X2 className="size-3.5" />
            </span>
            <span>{copy.backToDashboard}</span>
          </Link>

          <button
            type="button"
            onClick={handleExportCsv}
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card pr-3.5 pl-1.5 text-sm font-medium text-foreground shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
              <HiOutlineArrowDownTray className="size-3.5" />
            </span>
            <span>{copy.exportCsv}</span>
          </button>

          <Link
            href={routes.admin.catalogueProductNew}
            className="group inline-flex h-10 items-center gap-2 rounded-full bg-primary pr-4 pl-1.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-primary-foreground/15">
              <HiOutlinePlus className="size-4" />
            </span>
            <span>{copy.addProduct}</span>
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <ProductsKpiRow summary={summary} />

      {/* Toolbar + Table / Grid */}
      <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
        <CardContent className="flex flex-col gap-4 px-5 py-5">
          {/* Catalogue categories quick filter */}
          <ProductsGroupsCard
            groups={groups}
            products={products}
            activeGroup={groupFilter}
            onSelectGroup={(slug) => {
              setGroupFilter(slug);
              setPage(1);
            }}
          />

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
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

            {/* Right controls */}
            <div className="flex flex-wrap items-center gap-2">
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
                  <span>{copy.filterButton}</span>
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
                  <div className="space-y-1">
                    {[
                      {
                        label: copy.featuredOnly,
                        checked: featuredOnly,
                        toggle: () => {
                          setFeaturedOnly((v) => !v);
                          setPage(1);
                        },
                      },
                      {
                        label: copy.hasDatasheetOnly,
                        checked: hasDatasheetOnly,
                        toggle: () => {
                          setHasDatasheetOnly((v) => !v);
                          setPage(1);
                        },
                      },
                      {
                        label: copy.missingSpecsOnly,
                        checked: missingSpecsOnly,
                        toggle: () => {
                          setMissingSpecsOnly((v) => !v);
                          setPage(1);
                        },
                      },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={opt.toggle}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors",
                          opt.checked
                            ? "bg-primary/10 font-medium text-primary"
                            : "text-foreground hover:bg-muted/70",
                        )}
                      >
                        <span>{opt.label}</span>
                        {opt.checked ? (
                          <HiCheck className="size-4 text-primary" />
                        ) : null}
                      </button>
                    ))}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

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
          </div>

          {/* Status pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {(["all", ...STATUS_OPTIONS] as const).map((status) => {
                const isActive = statusFilter === status;
                const label =
                  status === "all"
                    ? copy.allStatuses
                    : adminCopy.statuses.product[status] ?? status;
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
                      <TableHead className="min-w-[320px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.product}
                      </TableHead>
                      <TableHead className="w-[170px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.group}
                      </TableHead>
                      <TableHead className="w-[130px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.status}
                      </TableHead>
                      <TableHead className="w-[120px] text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.updated}
                      </TableHead>
                      <TableHead className="w-[180px] pr-5 text-right text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                        {copy.columns.actions}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedItems.map((product) => {
                      const isPublished = product.status === "published";
                      const isDragging = draggedId === product.id;
                      const isDragOver =
                        dragOverId === product.id &&
                        draggedId !== null &&
                        draggedId !== product.id;

                      return (
                        <TableRow
                          key={product.id}
                          draggable={!hasFilters}
                          onDragStart={(e) => {
                            if (hasFilters) return;
                            setDraggedId(product.id);
                            e.dataTransfer.effectAllowed = "move";
                            e.dataTransfer.setData("text/plain", product.id);
                          }}
                          onDragOver={(e) => {
                            if (hasFilters || !draggedId) return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "move";
                            if (dragOverId !== product.id) {
                              setDragOverId(product.id);
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverId === product.id) {
                              setDragOverId(null);
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const sourceId =
                              draggedId || e.dataTransfer.getData("text/plain");
                            handleDropReorder(sourceId, product.id);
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
                              "bg-primary/10 ring-2 ring-inset ring-primary/40",
                          )}
                        >
                          <TableCell className="py-3.5 pl-5">
                            <div
                              title={
                                hasFilters
                                  ? copy.clearFilters
                                  : "Drag to reorder"
                              }
                              aria-label={`${copy.columns.order} ${product.sortOrder}: ${product.name}`}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 py-1.5 pr-2.5 pl-2 transition-colors",
                                hasFilters
                                  ? "cursor-not-allowed opacity-50"
                                  : "cursor-grab hover:border-primary/40 hover:bg-primary/5 active:cursor-grabbing",
                              )}
                            >
                              <LuGripVertical className="size-3.5 text-muted-foreground transition-colors group-hover:text-primary" />
                              <span className="min-w-[18px] text-center text-xs font-semibold text-foreground tabular-nums">
                                {String(product.sortOrder).padStart(2, "0")}
                              </span>
                            </div>
                          </TableCell>

                          <TableCell className="py-3.5">
                            <Link
                              href={routes.admin.catalogueProductDetail(
                                product.id,
                              )}
                              className="flex items-center gap-3.5 outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                            >
                              <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted shadow-xs">
                                {product.image ? (
                                  <Image
                                    src={product.image}
                                    alt={product.name}
                                    fill
                                    sizes="48px"
                                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                                  />
                                ) : (
                                  <HiOutlinePhoto className="size-5 text-muted-foreground/60" />
                                )}
                              </div>
                              <div className="flex min-w-0 flex-col gap-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                                    {product.name}
                                  </span>
                                  <span className="hidden rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
                                    /{product.slug}
                                  </span>
                                </div>
                                <p className="line-clamp-1 text-xs text-muted-foreground">
                                  {product.summary}
                                </p>
                              </div>
                            </Link>
                          </TableCell>

                          <TableCell className="py-3.5">
                            <div className="flex flex-col items-start gap-1">
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background px-2.5 py-0.5 text-xs font-medium text-foreground shadow-2xs">
                                <span
                                  aria-hidden="true"
                                  className="size-1.5 rounded-full bg-primary/70"
                                />
                                {product.subCategory}
                              </span>
                              <span className="pl-2 text-[11px] font-medium text-muted-foreground">
                                {product.categoryName}
                              </span>
                            </div>
                          </TableCell>

                          <TableCell className="py-3.5">
                            <StatusBadge
                              label={
                                adminCopy.statuses.product[product.status] ??
                                product.status
                              }
                              tone={
                                productStatusTones[product.status] ?? "neutral"
                              }
                            />
                          </TableCell>

                          <TableCell className="py-3.5 text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                            {formatShortDate(product.updatedAt)}
                          </TableCell>

                          <TableCell className="py-3.5 pr-5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleVisibility(product)}
                                title={
                                  isPublished
                                    ? copy.hideAction
                                    : copy.showAction
                                }
                                aria-label={`${isPublished ? copy.hideAction : copy.showAction} ${product.name}`}
                                className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                              >
                                {isPublished ? (
                                  <HiOutlineEyeSlash className="size-3.5" />
                                ) : (
                                  <HiOutlineEye className="size-3.5" />
                                )}
                              </button>

                              <Link
                                href={routes.public.product(product.slug)}
                                target="_blank"
                                rel="noreferrer"
                                title={copy.viewPublic}
                                aria-label={`${copy.viewPublic} ${product.name}`}
                                className="inline-flex size-8 items-center justify-center rounded-full border border-border/70 bg-background text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                              >
                                <HiOutlineArrowUpRight className="size-3.5" />
                              </Link>

                              <Link
                                href={routes.admin.catalogueProductEdit(
                                  product.id,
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
              {paginatedItems.map((product) => {
                const isPublished = product.status === "published";
                const StatusIcon =
                  product.status === "published"
                    ? HiOutlineCheckCircle
                    : product.status === "draft"
                      ? HiOutlinePencil
                      : HiOutlineEyeSlash;
                const statusBadgeClass =
                  product.status === "published"
                    ? "bg-status-success text-status-success-foreground ring-1 ring-status-success-foreground/15"
                    : product.status === "draft"
                      ? "bg-status-warning text-status-warning-foreground ring-1 ring-status-warning-foreground/15"
                      : "bg-muted text-muted-foreground ring-1 ring-border/70";

                return (
                  <div
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    {/* Cover photo */}
                    <Link
                      href={routes.admin.catalogueProductDetail(product.id)}
                      className="relative flex h-44 w-full items-center justify-center overflow-hidden bg-muted"
                    >
                      {product.image ? (
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <HiOutlinePhoto className="size-8 text-muted-foreground/50" />
                      )}
                      <span className="absolute top-3 left-3 inline-flex max-w-[calc(100%-4.5rem)] items-center gap-1.5 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-xs backdrop-blur-xs">
                        <span className="truncate">
                          {product.categoryName} · {product.subCategory}
                        </span>
                      </span>
                      <span className="absolute top-3 right-3 rounded-full bg-sidebar/85 px-2 py-0.5 text-[11px] font-semibold text-sidebar-foreground tabular-nums backdrop-blur-xs">
                        #{String(product.sortOrder).padStart(2, "0")}
                      </span>
                    </Link>

                    {/* Body */}
                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div className="space-y-1">
                        <Link
                          href={routes.admin.catalogueProductDetail(product.id)}
                          className="block outline-none"
                        >
                          <h3 className="truncate text-base leading-snug font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                            {product.name}
                          </h3>
                        </Link>
                        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          {product.summary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-3 tabular-nums">
                          <span>
                            <strong className="font-semibold text-foreground">
                              {product.specs.length}
                            </strong>{" "}
                            {copy.readiness.specs}
                          </span>
                          <span>
                            <strong className="font-semibold text-foreground">
                              {product.faqs.length}
                            </strong>{" "}
                            {product.faqs.length === 1 ? "FAQ" : copy.readiness.faqs}
                          </span>
                        </div>
                        <span className="shrink-0 tabular-nums">
                          {formatShortDate(product.updatedAt)}
                        </span>
                      </div>

                      {/* Footer actions */}
                      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-3.5">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
                            statusBadgeClass,
                          )}
                        >
                          <StatusIcon className="size-3.5 shrink-0" />
                          <span>
                            {adminCopy.statuses.product[product.status] ??
                              product.status}
                          </span>
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleVisibility(product)}
                            className="inline-flex h-9 items-center justify-center rounded-full border border-border/70 bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
                          >
                            {isPublished ? copy.hideAction : copy.showAction}
                          </button>

                          <Link
                            href={routes.public.product(product.slug)}
                            target="_blank"
                            rel="noreferrer"
                            title={copy.viewPublic}
                            aria-label={`${copy.viewPublic} ${product.name}`}
                            className="inline-flex size-9 items-center justify-center rounded-full border border-border/70 bg-background text-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
                          >
                            <HiOutlineArrowUpRight className="size-4" />
                          </Link>

                          <Link
                            href={routes.admin.catalogueProductEdit(
                              product.id,
                            )}
                            className="inline-flex h-9 items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
                          >
                            {copy.editAction}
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
            <TablePagination
              page={currentPage}
              pageSize={PAGE_SIZE}
              totalItems={filtered.length}
              onPageChange={setPage}
            />
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

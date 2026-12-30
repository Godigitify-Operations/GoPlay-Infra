"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  HiOutlineArrowLeft,
  HiOutlineArrowUpRight,
  HiOutlineCheck,
  HiOutlineCheckCircle,
  HiOutlineDocumentText,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlinePencil,
  HiOutlinePencilSquare,
  HiOutlinePhoto,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";

import { Card } from "@/components/ui/card";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import {
  deleteProductAction,
  toggleProductVisibilityAction,
} from "@/features/admin-products/actions";
import type {
  AdminProduct,
  ProductStatus,
} from "@/features/admin-products/types";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProductOverviewViewProps {
  product: AdminProduct;
  allProducts: AdminProduct[];
}

type DetailTab = "specs" | "faqs" | "datasheet" | "related";

export function ProductOverviewView({
  product,
  allProducts,
}: ProductOverviewViewProps) {
  const copy = adminCopy.products.detail;
  const productsCopy = adminCopy.products;
  const router = useRouter();
  const [status, setStatus] = useState<ProductStatus>(product.status);
  const [activeTab, setActiveTab] = useState<DetailTab>("specs");
  const [isDeleting, setIsDeleting] = useState(false);

  const isPublished = status === "published";
  const relatedProducts = allProducts.filter((item) =>
    product.relatedSlugs.includes(item.slug),
  );

  const checklist = [
    { label: "Summary", ready: product.summary.trim().length > 0 },
    { label: "Photo", ready: product.image.trim().length > 0 },
    { label: "Specs", ready: product.specs.length > 0 },
    { label: "Datasheet", ready: Boolean(product.datasheet?.url) },
    { label: "FAQs", ready: product.faqs.length > 0 },
    { label: "Related", ready: relatedProducts.length > 0 },
  ];

  const StatusIcon =
    status === "published"
      ? HiOutlineCheckCircle
      : status === "draft"
        ? HiOutlinePencil
        : HiOutlineEyeSlash;

  const statusPillClass =
    status === "published"
      ? "bg-status-success text-status-success-foreground"
      : status === "draft"
        ? "bg-status-warning text-status-warning-foreground"
        : "bg-sidebar-foreground/15 text-sidebar-foreground";

  async function handleToggleVisibility() {
    const previousStatus = status;
    const nextStatus: ProductStatus = isPublished ? "hidden" : "published";
    setStatus(nextStatus);
    const result = await toggleProductVisibilityAction(product.id, nextStatus);
    if (!result.ok) {
      setStatus(previousStatus);
      showStatusToast({
        title: result.error,
        icon: HiOutlineXMark,
      });
      return;
    }
    setStatus(result.data.status);
    showStatusToast({
      title:
        nextStatus === "published"
          ? productsCopy.shownToast
          : productsCopy.hiddenToast,
      icon: nextStatus === "published" ? HiOutlineEye : HiOutlineEyeSlash,
    });
  }

  async function handleDelete() {
    if (isDeleting) return;
    const confirmed = window.confirm(
      `Delete "${product.name}"? This cannot be undone.`,
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      const result = await deleteProductAction(product.id);
      if (!result.ok) {
        showStatusToast({
          title: result.error,
          icon: HiOutlineXMark,
        });
        return;
      }
      showStatusToast({
        title: "Product deleted",
        icon: HiOutlineTrash,
      });
      router.push(routes.admin.catalogueProducts);
      router.refresh();
    } finally {
      setIsDeleting(false);
    }
  }

  const tabs: { key: DetailTab; label: string; count?: number }[] = [
    { key: "specs", label: "Specs", count: product.specs.length },
    { key: "faqs", label: "FAQs", count: product.faqs.length },
    { key: "datasheet", label: "Datasheet" },
    { key: "related", label: "Related", count: relatedProducts.length },
  ];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1280px] items-center justify-center">
      <Card className="grid min-h-[600px] w-full grid-cols-1 gap-0 overflow-hidden rounded-3xl border-border/60 bg-card p-0 shadow-xs lg:grid-cols-12">
        {/* Left panel: Photo + dark summary */}
        <div className="flex flex-col bg-sidebar text-sidebar-foreground lg:col-span-5">
          <div className="relative flex min-h-[280px] flex-1 items-center justify-center overflow-hidden bg-muted lg:min-h-[380px]">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
                priority
              />
            ) : (
              <HiOutlinePhoto className="size-12 text-muted-foreground/50" />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-sidebar to-transparent"
            />
          </div>

          <div className="flex flex-col gap-3 px-7 pt-2 pb-6 sm:px-8 sm:pb-7">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tabular-nums",
                  statusPillClass,
                )}
              >
                <StatusIcon className="size-3.5" />
                <span>
                  {adminCopy.statuses.product[status] ?? status} ·{" "}
                  {String(product.sortOrder).padStart(2, "0")}
                </span>
              </span>
            </div>

            <h1 className="text-3xl leading-[1.08] font-bold tracking-tight text-sidebar-foreground sm:text-4xl">
              {product.name}
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-sidebar-foreground/80">
              {product.summary}
            </p>
          </div>
        </div>

        {/* Right panel: Actions, tabs, content, readiness footer */}
        <div className="flex flex-col px-6 py-6 sm:px-8 sm:py-7 lg:col-span-7">
          {/* Top action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={routes.admin.catalogueProducts}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              <HiOutlineArrowLeft className="size-4" />
              <span className="underline-offset-4 hover:underline">
                {adminCopy.products.title}
              </span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleVisibility}
                className="inline-flex h-9 items-center justify-center rounded-full border border-border/70 bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                {isPublished
                  ? productsCopy.hideAction
                  : productsCopy.showAction}
              </button>

              <Link
                href={routes.public.product(product.slug)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border/70 bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <span>View live</span>
                <HiOutlineArrowUpRight className="size-3.5" />
              </Link>

              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDelete}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-destructive/30 bg-background px-4 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
              >
                <HiOutlineTrash className="size-3.5" />
                <span>{isDeleting ? "Deleting..." : "Delete"}</span>
              </button>

              <Link
                href={routes.admin.catalogueProductEdit(product.id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
              >
                <HiOutlinePencilSquare className="size-3.5" />
                <span>{productsCopy.editAction}</span>
              </Link>
            </div>
          </div>

          {/* Breadcrumb metadata */}
          <p className="mt-6 text-xs text-muted-foreground">
            {product.categoryName} › {product.subCategory} ·{" "}
            <span className="font-mono">/{product.slug}</span> · Updated{" "}
            <span className="tabular-nums">
              {formatShortDate(product.updatedAt)}
            </span>
          </p>

          {/* Tabs */}
          <div className="mt-5 grid grid-cols-4 border-b border-border/70">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "inline-flex h-11 items-center justify-center gap-1.5 rounded-t-xl px-2 text-xs font-semibold transition-colors sm:text-sm",
                    isActive
                      ? "bg-sidebar text-sidebar-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                  )}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" ? (
                    <span
                      className={cn(
                        "tabular-nums",
                        isActive
                          ? "text-sidebar-foreground/80"
                          : "text-muted-foreground/80",
                      )}
                    >
                      {tab.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Tab content */}
          <div className="flex-1 py-6">
            {activeTab === "specs" ? (
              product.specs.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
                  {copy.specsEmpty}
                </p>
              ) : (
                <dl className="divide-y divide-border/60">
                  {product.specs.map((row) => (
                    <div
                      key={row.id}
                      className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                    >
                      <dt className="text-sm text-muted-foreground">
                        {row.label}
                      </dt>
                      <dd className="text-sm font-semibold text-foreground sm:text-right">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )
            ) : null}

            {activeTab === "faqs" ? (
              product.faqs.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
                  {copy.faqsEmpty}
                </p>
              ) : (
                <div className="space-y-3">
                  {product.faqs.map((faq) => (
                    <div
                      key={faq.id}
                      className="rounded-2xl border border-border/60 bg-muted/25 p-4"
                    >
                      <h3 className="text-sm font-semibold text-foreground">
                        {faq.question}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              )
            ) : null}

            {activeTab === "datasheet" ? (
              product.datasheet ? (
                <div className="flex items-start gap-4 rounded-2xl border border-border/60 bg-muted/25 p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <HiOutlineDocumentText className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">
                      {product.datasheet.title}
                    </p>
                    <p className="mt-1 truncate font-mono text-xs text-muted-foreground">
                      {product.datasheet.url}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
                  {copy.missingLabel}
                </p>
              )
            ) : null}

            {activeTab === "related" ? (
              relatedProducts.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
                  {copy.missingLabel}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {relatedProducts.map((item) => (
                    <Link
                      key={item.id}
                      href={routes.admin.catalogueProductDetail(item.id)}
                      className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
                    >
                      <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <HiOutlinePhoto className="size-5 text-muted-foreground/60" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.categoryName} › {item.subCategory}
                        </p>
                      </div>
                      <HiOutlineArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                    </Link>
                  ))}
                </div>
              )
            ) : null}
          </div>

          {/* Compact checklist strip */}
          <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
            {checklist.map((item) => (
              <span
                key={item.label}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  item.ready
                    ? "bg-status-success text-status-success-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {item.ready ? (
                  <HiOutlineCheck className="size-3 shrink-0" />
                ) : null}
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

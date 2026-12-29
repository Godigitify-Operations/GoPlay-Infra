"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  HiOutlineArrowLeft,
  HiOutlineArrowUpRight,
  HiOutlineCheck,
  HiOutlineCheckCircle,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlinePencil,
  HiOutlinePencilSquare,
} from "react-icons/hi2";

import { Card } from "@/components/ui/card";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import type {
  AdminService,
  ServiceStatus,
} from "@/features/admin-services/types";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ServiceOverviewViewProps {
  service: AdminService;
  allServices: AdminService[];
}

type DetailTab = "details" | "related";

export function ServiceOverviewView({
  service,
  allServices,
}: ServiceOverviewViewProps) {
  const servicesCopy = adminCopy.services;
  const [status, setStatus] = useState<ServiceStatus>(service.status);
  const [activeTab, setActiveTab] = useState<DetailTab>("details");

  const isPublished = status === "published";
  const sameGroupServices = allServices.filter(
    (item) => item.id !== service.id && item.groupSlug === service.groupSlug,
  );

  const checklist = [
    { label: "Summary", ready: service.summary.trim().length > 0 },
    { label: "Photo", ready: service.image.trim().length > 0 },
    { label: "Featured", ready: service.featured },
    { label: "Published", ready: isPublished },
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

  function handleToggleVisibility() {
    const nextStatus: ServiceStatus = isPublished ? "hidden" : "published";
    setStatus(nextStatus);
    showStatusToast({
      title:
        nextStatus === "published"
          ? servicesCopy.shownToast
          : servicesCopy.hiddenToast,
      icon: nextStatus === "published" ? HiOutlineEye : HiOutlineEyeSlash,
    });
  }

  const tabs: { key: DetailTab; label: string; count?: number }[] = [
    { key: "details", label: "Details" },
    { key: "related", label: "Same group", count: sameGroupServices.length },
  ];

  const details = [
    { label: "Service group", value: service.groupName },
    { label: "URL slug", value: `/${service.slug}` },
    { label: "Display order", value: String(service.sortOrder).padStart(2, "0") },
    { label: "Featured", value: service.featured ? "Yes" : "No" },
    { label: "Updated", value: formatShortDate(service.updatedAt) },
  ];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1280px] items-center justify-center">
      <Card className="grid min-h-[600px] w-full grid-cols-1 gap-0 overflow-hidden rounded-3xl border-border/60 bg-card p-0 shadow-xs lg:grid-cols-12">
        {/* Left panel: Photo + dark summary */}
        <div className="flex flex-col bg-sidebar text-sidebar-foreground lg:col-span-5">
          <div className="relative min-h-[280px] flex-1 overflow-hidden bg-muted lg:min-h-[380px]">
            <Image
              src={service.image}
              alt={service.name}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
              priority
            />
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
                  {adminCopy.statuses.service[status] ?? status} ·{" "}
                  {String(service.sortOrder).padStart(2, "0")}
                </span>
              </span>
            </div>

            <h1 className="text-3xl leading-[1.08] font-bold tracking-tight text-sidebar-foreground sm:text-4xl">
              {service.name}
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-sidebar-foreground/80">
              {service.summary}
            </p>
          </div>
        </div>

        {/* Right panel: Actions, tabs, content, readiness footer */}
        <div className="flex flex-col px-6 py-6 sm:px-8 sm:py-7 lg:col-span-7">
          {/* Top action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={routes.admin.catalogueServices}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              <HiOutlineArrowLeft className="size-4" />
              <span className="underline-offset-4 hover:underline">
                {adminCopy.services.title}
              </span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleVisibility}
                className="inline-flex h-9 items-center justify-center rounded-full border border-border/70 bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                {isPublished
                  ? servicesCopy.hideAction
                  : servicesCopy.showAction}
              </button>

              <Link
                href={routes.public.service(service.slug)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border/70 bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <span>View live</span>
                <HiOutlineArrowUpRight className="size-3.5" />
              </Link>

              <Link
                href={routes.admin.catalogueServiceEdit(service.id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
              >
                <HiOutlinePencilSquare className="size-3.5" />
                <span>{servicesCopy.editAction}</span>
              </Link>
            </div>
          </div>

          {/* Breadcrumb metadata */}
          <p className="mt-6 text-xs text-muted-foreground">
            {service.groupName} ·{" "}
            <span className="font-mono">/{service.slug}</span> · Updated{" "}
            <span className="tabular-nums">
              {formatShortDate(service.updatedAt)}
            </span>
          </p>

          {/* Tabs */}
          <div className="mt-5 grid grid-cols-2 border-b border-border/70">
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
            {activeTab === "details" ? (
              <dl className="divide-y divide-border/60">
                {details.map((row) => (
                  <div
                    key={row.label}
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
            ) : null}

            {activeTab === "related" ? (
              sameGroupServices.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
                  No other services in this group yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {sameGroupServices.map((item) => (
                    <Link
                      key={item.id}
                      href={routes.admin.catalogueServiceDetail(item.id)}
                      className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
                    >
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.summary}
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

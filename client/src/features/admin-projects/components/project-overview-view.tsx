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
  HiOutlineMapPin,
  HiOutlinePencil,
  HiOutlinePencilSquare,
} from "react-icons/hi2";

import { Card } from "@/components/ui/card";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import type {
  AdminProject,
  ProjectStatus,
} from "@/features/admin-projects/types";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface ProjectOverviewViewProps {
  project: AdminProject;
  allProjects: AdminProject[];
}

type DetailTab = "specs" | "related";

export function ProjectOverviewView({
  project,
  allProjects,
}: ProjectOverviewViewProps) {
  const projectsCopy = adminCopy.projects;
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [activeTab, setActiveTab] = useState<DetailTab>("specs");

  const isPublished = status === "published";
  const sameSegmentProjects = allProjects.filter(
    (item) =>
      item.id !== project.id && item.segmentSlug === project.segmentSlug,
  );

  const checklist = [
    { label: "Summary", ready: project.summary.trim().length > 0 },
    { label: "Photo", ready: project.image.trim().length > 0 },
    {
      label: "Location",
      ready:
        project.city.trim().length > 0 &&
        project.city !== "Location to be added",
    },
    { label: "Surface", ready: project.surface.trim().length > 0 },
    { label: "Size", ready: project.size.trim().length > 0 },
    { label: "Featured", ready: project.featured },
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
    const nextStatus: ProjectStatus = isPublished ? "hidden" : "published";
    setStatus(nextStatus);
    showStatusToast({
      title:
        nextStatus === "published"
          ? projectsCopy.shownToast
          : projectsCopy.hiddenToast,
      icon: nextStatus === "published" ? HiOutlineEye : HiOutlineEyeSlash,
    });
  }

  const tabs: { key: DetailTab; label: string; count?: number }[] = [
    { key: "specs", label: "Details", count: 5 },
    { key: "related", label: "Same segment", count: sameSegmentProjects.length },
  ];

  const details = [
    { label: "Owner segment", value: project.segmentName },
    { label: "Location", value: project.city },
    { label: "Sport", value: project.sport },
    { label: "Surface", value: project.surface },
    { label: "Size", value: project.size },
  ];

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1280px] items-center justify-center">
      <Card className="grid min-h-[600px] w-full grid-cols-1 gap-0 overflow-hidden rounded-3xl border-border/60 bg-card p-0 shadow-xs lg:grid-cols-12">
        {/* Left panel: Photo + dark summary */}
        <div className="flex flex-col bg-sidebar text-sidebar-foreground lg:col-span-5">
          <div className="relative min-h-[280px] flex-1 overflow-hidden bg-muted lg:min-h-[380px]">
            <Image
              src={project.image}
              alt={project.title}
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
                  {adminCopy.statuses.project[status] ?? status} ·{" "}
                  {String(project.sortOrder).padStart(2, "0")}
                </span>
              </span>
            </div>

            <h1 className="text-3xl leading-[1.08] font-bold tracking-tight text-sidebar-foreground sm:text-4xl">
              {project.title}
            </h1>

            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-sidebar-foreground/75">
              <HiOutlineMapPin className="size-3.5 shrink-0" />
              <span>{project.city}</span>
            </p>

            <p className="max-w-md text-sm leading-relaxed text-sidebar-foreground/80">
              {project.summary}
            </p>
          </div>
        </div>

        {/* Right panel: Actions, tabs, content, readiness footer */}
        <div className="flex flex-col px-6 py-6 sm:px-8 sm:py-7 lg:col-span-7">
          {/* Top action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={routes.admin.projects}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              <HiOutlineArrowLeft className="size-4" />
              <span className="underline-offset-4 hover:underline">
                {adminCopy.projects.title}
              </span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleVisibility}
                className="inline-flex h-9 items-center justify-center rounded-full border border-border/70 bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                {isPublished
                  ? projectsCopy.hideAction
                  : projectsCopy.showAction}
              </button>

              <Link
                href={routes.public.project(project.slug)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border/70 bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
              >
                <span>View live</span>
                <HiOutlineArrowUpRight className="size-3.5" />
              </Link>

              <Link
                href={routes.admin.projectEdit(project.id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
              >
                <HiOutlinePencilSquare className="size-3.5" />
                <span>{projectsCopy.editAction}</span>
              </Link>
            </div>
          </div>

          {/* Breadcrumb metadata */}
          <p className="mt-6 text-xs text-muted-foreground">
            {project.segmentName} › {project.sport} ·{" "}
            <span className="font-mono">/{project.slug}</span> · Updated{" "}
            <span className="tabular-nums">
              {formatShortDate(project.updatedAt)}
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
            {activeTab === "specs" ? (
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
              sameSegmentProjects.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border/70 px-4 py-10 text-center text-sm text-muted-foreground">
                  No other projects in this segment yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {sameSegmentProjects.map((item) => (
                    <Link
                      key={item.id}
                      href={routes.admin.projectDetail(item.id)}
                      className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-background/60 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
                    >
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.sport} · {item.surface}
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

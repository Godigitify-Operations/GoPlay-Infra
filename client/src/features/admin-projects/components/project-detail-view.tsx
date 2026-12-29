"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  HiCheck,
  HiOutlineArrowLeft,
  HiOutlineArrowUpRight,
  HiOutlineCheckCircle,
  HiOutlinePhoto,
  HiOutlineSparkles,
} from "react-icons/hi2";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import { PROJECT_IMAGE_PRESETS } from "@/features/admin-projects/queries";
import type {
  AdminProject,
  ProjectSegmentInfo,
  ProjectSegmentSlug,
  ProjectStatus,
} from "@/features/admin-projects/types";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { SmallTriangleIcon } from "@/features/dashboard/components/small-triangle-icon";
import { cn } from "@/lib/utils";

interface ProjectDetailViewProps {
  mode?: "create" | "edit";
  project?: AdminProject;
  segments: ProjectSegmentInfo[];
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function ProjectDetailView({
  mode = "edit",
  project,
  segments,
}: ProjectDetailViewProps) {
  const isCreate = mode === "create" || !project;
  const copy = adminCopy.projects.form;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(project?.slug));
  const [segmentSlug, setSegmentSlug] = useState<ProjectSegmentSlug>(
    project?.segmentSlug ?? segments[0]?.slug ?? "schools",
  );
  const [city, setCity] = useState(project?.city ?? "");
  const [sport, setSport] = useState(project?.sport ?? "");
  const [surface, setSurface] = useState(project?.surface ?? "");
  const [size, setSize] = useState(project?.size ?? "");
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [image, setImage] = useState<string>(isCreate ? "" : project.image);
  const [featured, setFeatured] = useState(project?.featured ?? false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [status, setStatus] = useState<ProjectStatus>(
    project?.status ?? "draft",
  );

  const displaySlug = slug || (isCreate ? "new-project" : project.slug);
  const selectedSegment =
    segments.find((s) => s.slug === segmentSlug) ?? segments[0];

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugEdited) {
      setSlug(toSlug(value));
    }
  }

  function handleFilePicked(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    setImage(URL.createObjectURL(file));
    setShowPresets(false);
  }

  function handleSave(nextStatus: ProjectStatus) {
    setStatus(nextStatus);
    showStatusToast({
      title: isCreate ? copy.createdToast : copy.savedToast,
      description: adminCopy.statuses.project[nextStatus] ?? nextStatus,
      icon: HiOutlineCheckCircle,
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 pb-0">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
        <Link
          href={
            isCreate
              ? routes.admin.projects
              : routes.admin.projectDetail(project.id)
          }
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
        >
          <HiOutlineArrowLeft className="size-4" />
          <span className="underline-offset-4 hover:underline">
            {adminCopy.projects.title}
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {!isCreate ? (
            <Link
              href={routes.public.project(project.slug)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>{adminCopy.projects.viewPublic}</span>
              <HiOutlineArrowUpRight className="size-3.5" />
            </Link>
          ) : null}
          <p className="text-xs font-medium text-muted-foreground">
            You&apos;re editing the page visitors will see
          </p>
        </div>
      </div>

      {/* Cover photo dropzone */}
      <div className="flex flex-col gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFilePicked(e.target.files?.[0])}
        />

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
            handleFilePicked(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "group relative flex h-56 w-full cursor-pointer items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed transition-all sm:h-64",
            isDragActive
              ? "border-primary bg-primary/10"
              : image
                ? "border-border/60 bg-muted"
                : "border-primary/25 bg-primary/[0.04] hover:border-primary/50 hover:bg-primary/[0.07]",
          )}
        >
          {image ? (
            <>
              <Image
                src={image}
                alt={title || "Project cover preview"}
                fill
                sizes="(max-width: 1280px) 100vw, 1200px"
                className="object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-sidebar/45 opacity-0 transition-opacity group-hover:opacity-100">
                <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-card px-4 text-xs font-semibold text-foreground shadow-sm">
                  <HiOutlinePhoto className="size-4 text-primary" />
                  Change cover photo
                </span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <HiOutlinePhoto className="size-5" />
              </span>
              <p className="text-sm font-medium text-foreground">
                + Drop your cover photo here
              </p>
              <p className="text-xs text-muted-foreground">
                Click to upload or pick from sample photos below
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowPresets((v) => !v)}
            className="text-xs font-medium text-primary hover:underline"
          >
            {showPresets ? "Hide sample photos" : "Choose from sample photos"}
          </button>
          {image ? (
            <button
              type="button"
              onClick={() => setImage("")}
              className="text-xs font-medium text-muted-foreground hover:text-destructive"
            >
              Remove photo
            </button>
          ) : null}
        </div>

        {showPresets ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {PROJECT_IMAGE_PRESETS.map((preset) => {
              const selected = image === preset.src;
              return (
                <button
                  key={preset.src}
                  type="button"
                  onClick={() => {
                    setImage(preset.src);
                    setShowPresets(false);
                  }}
                  className={cn(
                    "relative aspect-video overflow-hidden rounded-xl border-2 transition-all",
                    selected
                      ? "border-primary ring-2 ring-primary/30"
                      : "border-transparent hover:border-primary/40",
                  )}
                >
                  <Image
                    src={preset.src}
                    alt={preset.label}
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Two-column inline editor canvas */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left column: Segment, Title, Summary, Featured */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 border-b border-dashed border-primary/30 pb-3">
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={copy.segmentLabel}
                className="inline-flex h-8 items-center gap-2 rounded-full bg-primary/10 pr-3 pl-3.5 text-xs font-semibold text-primary transition-colors outline-none hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                <span>{selectedSegment?.name ?? copy.segmentLabel}</span>
                <SmallTriangleIcon className="size-2 text-primary/80" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-56 rounded-2xl border-border/70 p-2 shadow-lg"
              >
                {segments.map((segment) => {
                  const active = segment.slug === segmentSlug;
                  return (
                    <button
                      key={segment.slug}
                      type="button"
                      onClick={() => setSegmentSlug(segment.slug)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors",
                        active
                          ? "bg-primary/10 font-semibold text-primary"
                          : "text-foreground hover:bg-muted/70",
                      )}
                    >
                      <span>{segment.name}</span>
                      {active ? <HiCheck className="size-4 text-primary" /> : null}
                    </button>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              type="button"
              aria-pressed={featured}
              onClick={() => setFeatured((prev) => !prev)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors",
                featured
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-dashed border-border/80 bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <HiOutlineSparkles className="size-3.5" />
              <span>{copy.featuredLabel}</span>
            </button>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder={copy.titlePlaceholder}
            aria-label={copy.titleLabel}
            className="w-full border-b border-transparent bg-transparent text-3xl font-bold tracking-tight text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-primary/40 sm:text-4xl"
          />

          <textarea
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder={copy.summaryPlaceholder}
            aria-label={copy.summaryLabel}
            className="w-full resize-none rounded-2xl border border-border/60 bg-card p-4 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
          />
        </div>

        {/* Right column: Location, Sport, Surface, Size */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-xs">
            <h2 className="text-sm font-semibold text-foreground">
              Project details
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Shown in the project table, cards, and overview page.
            </p>

            <div className="mt-5 divide-y divide-border/50">
              {[
                {
                  id: "project-city",
                  label: copy.cityLabel,
                  placeholder: copy.cityPlaceholder,
                  value: city,
                  onChange: setCity,
                },
                {
                  id: "project-sport",
                  label: copy.sportLabel,
                  placeholder: copy.sportPlaceholder,
                  value: sport,
                  onChange: setSport,
                },
                {
                  id: "project-surface",
                  label: copy.surfaceLabel,
                  placeholder: copy.surfacePlaceholder,
                  value: surface,
                  onChange: setSurface,
                },
                {
                  id: "project-size",
                  label: copy.sizeLabel,
                  placeholder: copy.sizePlaceholder,
                  value: size,
                  onChange: setSize,
                },
              ].map((field) => (
                <div
                  key={field.id}
                  className="flex flex-col gap-1.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <label
                    htmlFor={field.id}
                    className="shrink-0 text-xs font-medium text-muted-foreground"
                  >
                    {field.label}
                  </label>
                  <input
                    id={field.id}
                    type="text"
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full rounded-lg bg-transparent text-left text-sm font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground/60 focus:text-primary sm:text-right"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom action bar */}
      <div className="mt-0 flex flex-wrap items-center justify-between gap-3 rounded-full bg-sidebar py-2 pr-2 pl-5 text-sidebar-foreground shadow-lg">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-sidebar-foreground/85">
          <span className="font-semibold text-sidebar-foreground">
            {adminCopy.statuses.project[status] ?? status}
          </span>
          <span aria-hidden="true">·</span>
          <input
            type="text"
            value={displaySlug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(toSlug(e.target.value));
            }}
            aria-label={copy.slugLabel}
            className="w-36 bg-transparent font-mono text-xs text-sidebar-foreground/80 outline-none focus:text-sidebar-foreground sm:w-48"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSave("draft")}
            className="inline-flex h-9 items-center justify-center rounded-full bg-card px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-secondary"
          >
            Save draft
          </button>
          <button
            type="button"
            onClick={() => handleSave("published")}
            className="inline-flex h-9 items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
          >
            {isCreate ? "Publish project" : "Save & publish"}
          </button>
        </div>
      </div>
    </div>
  );
}

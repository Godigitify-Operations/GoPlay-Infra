"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  HiOutlineArrowLeft,
  HiOutlineArrowUpRight,
  HiOutlineCheckCircle,
  HiOutlinePhoto,
  HiOutlineXMark,
} from "react-icons/hi2";

import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import {
  createCategoryAction,
  updateCategoryAction,
} from "@/features/admin-categories/actions";
import { CATEGORY_IMAGE_PRESETS } from "@/features/admin-categories/lib/constants";
import type {
  AdminCategory,
  CategoryStatus,
} from "@/features/admin-categories/types";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";

interface CategoryDetailViewProps {
  mode?: "create" | "edit";
  category?: AdminCategory;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function CategoryDetailView({
  mode = "edit",
  category,
}: CategoryDetailViewProps) {
  const isCreate = mode === "create" || !category;
  const router = useRouter();
  const copy = adminCopy.categories.form;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { startUpload, isUploading } = useUploadThing("productImage", {
    onClientUploadComplete: (files) => {
      const uploadedUrl = files[0]?.ufsUrl;
      if (uploadedUrl) {
        setImage(uploadedUrl);
        setShowPresets(false);
        showStatusToast({
          title: "Photo uploaded",
          icon: HiOutlineCheckCircle,
        });
      }
    },
    onUploadError: (err) => {
      showStatusToast({
        title: err.message || "Photo upload failed.",
        icon: HiOutlineXMark,
      });
    },
  });

  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(category?.slug));
  const [description, setDescription] = useState(category?.description ?? "");
  const [image, setImage] = useState<string>(isCreate ? "" : category.image);
  const [isDragActive, setIsDragActive] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [status, setStatus] = useState<CategoryStatus>(
    category?.status ?? "published",
  );

  const displaySlug = slug || (isCreate ? "new-category" : category.slug);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEdited) {
      setSlug(toSlug(value));
    }
  }

  async function handleFilePicked(file: File | undefined) {
    if (!file || !file.type.startsWith("image/") || isUploading) return;
    setShowPresets(false);
    await startUpload([file]);
  }

  async function handleSave(nextStatus: CategoryStatus) {
    if (isSaving || isUploading) return;
    if (image.startsWith("blob:")) {
      showStatusToast({
        title: "Wait for the photo upload to finish before saving.",
        icon: HiOutlineXMark,
      });
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        name,
        slug: slug || toSlug(name),
        description,
        image,
        status: nextStatus,
      };
      const result = isCreate
        ? await createCategoryAction(payload)
        : await updateCategoryAction(category.id, payload);

      if (!result.ok) {
        showStatusToast({
          title: result.error,
          icon: HiOutlineXMark,
        });
        return;
      }

      setStatus(result.data.status);
      showStatusToast({
        title: isCreate ? copy.createdToast : copy.savedToast,
        description:
          adminCopy.statuses.category[result.data.status] ?? result.data.status,
        icon: HiOutlineCheckCircle,
      });

      if (isCreate) {
        router.push(routes.admin.catalogueCategoryDetail(result.data.id));
      } else {
        router.refresh();
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 pb-0">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-4">
        <Link
          href={
            isCreate
              ? routes.admin.catalogueCategories
              : routes.admin.catalogueCategoryDetail(category.id)
          }
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
        >
          <HiOutlineArrowLeft className="size-4" />
          <span className="underline-offset-4 hover:underline">
            {adminCopy.categories.title}
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {!isCreate ? (
            <Link
              href={`${routes.public.products}#${category.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>{adminCopy.categories.viewPublic}</span>
              <HiOutlineArrowUpRight className="size-3.5" />
            </Link>
          ) : null}
          <p className="text-xs font-medium text-muted-foreground">
            You&apos;re editing a top-level catalogue category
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
                alt={name || "Category cover preview"}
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
            {CATEGORY_IMAGE_PRESETS.map((preset) => {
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

      {/* Inline editor */}
      <div className="flex flex-col gap-6">
        <input
          type="text"
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder={copy.namePlaceholder}
          aria-label={copy.nameLabel}
          className="w-full border-b border-transparent bg-transparent text-3xl font-bold tracking-tight text-foreground outline-none placeholder:text-muted-foreground/60 focus:border-primary/40 sm:text-4xl"
        />

        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={copy.descriptionPlaceholder}
          aria-label={copy.descriptionLabel}
          className="w-full max-w-3xl resize-none rounded-2xl border border-border/60 bg-card p-4 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/70 focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
        />
      </div>

      {/* Bottom action bar */}
      <div className="mt-0 flex flex-wrap items-center justify-between gap-3 rounded-full bg-sidebar py-2 pr-2 pl-5 text-sidebar-foreground shadow-lg">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-sidebar-foreground/85">
          <span className="font-semibold text-sidebar-foreground">
            {adminCopy.statuses.category[status] ?? status}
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
            disabled={isSaving || isUploading}
            onClick={() => handleSave("hidden")}
            className="inline-flex h-9 items-center justify-center rounded-full bg-card px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-secondary disabled:opacity-60"
          >
            {isUploading
              ? "Uploading..."
              : isSaving
                ? "Saving..."
                : "Save hidden"}
          </button>
          <button
            type="button"
            disabled={isSaving || isUploading}
            onClick={() => handleSave("published")}
            className="inline-flex h-9 items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {isUploading
              ? "Uploading..."
              : isSaving
                ? "Saving..."
                : isCreate
                  ? "Publish category"
                  : "Save & publish"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  HiCheck,
  HiOutlineArrowLeft,
  HiOutlineArrowUpRight,
  HiOutlineCheckCircle,
  HiOutlineDocumentText,
  HiOutlinePhoto,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import {
  createProductAction,
  updateProductAction,
} from "@/features/admin-products/actions";
import type {
  AdminProduct,
  ProductCategoryInfo,
  ProductFaqItem,
  ProductSpecRow,
  ProductStatus,
} from "@/features/admin-products/types";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { SmallTriangleIcon } from "@/features/dashboard/components/small-triangle-icon";
import { useUploadThing } from "@/lib/uploadthing";
import { cn } from "@/lib/utils";

interface ProductDetailViewProps {
  mode?: "create" | "edit";
  product?: AdminProduct;
  groups: ProductCategoryInfo[];
  allProducts: AdminProduct[];
}

const IMAGE_PRESETS = [
  "/images/catalogue/cricket.jpg",
  "/images/catalogue/football.jpg",
  "/images/catalogue/badminton.jpg",
  "/images/catalogue/basketball.jpg",
  "/images/catalogue/tennis.jpg",
  "/images/catalogue/athletics.jpg",
  "/images/catalogue/playground.jpg",
  "/images/catalogue/wooden.jpg",
  "/images/menu-courts.jpg",
  "/images/hero-campus.jpg",
];

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const DEFAULT_CREATE_SPECS: ProductSpecRow[] = [
  { id: "spec-1", label: "Surface", value: "" },
  { id: "spec-2", label: "Supply format", value: "" },
  { id: "spec-3", label: "Delivery", value: "" },
];

export function ProductDetailView({
  mode = "edit",
  product,
  groups,
  allProducts,
}: ProductDetailViewProps) {
  const isCreate = mode === "create" || !product;
  const router = useRouter();
  const copy = adminCopy.products.detail;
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

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(product?.slug));
  const [groupSlug, setGroupSlug] = useState(
    product?.categorySlug ?? groups[0]?.slug ?? "sports",
  );
  const [subCategory, setSubCategory] = useState(product?.subCategory ?? "");
  const [summary, setSummary] = useState(product?.summary ?? "");
  const [image, setImage] = useState<string>(isCreate ? "" : product.image);
  const [isDragActive, setIsDragActive] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [status, setStatus] = useState<ProductStatus>(
    product?.status ?? "draft",
  );
  const [featured, setFeatured] = useState<boolean>(product?.featured ?? false);

  const [specs, setSpecs] = useState<ProductSpecRow[]>(
    isCreate ? DEFAULT_CREATE_SPECS : product.specs,
  );
  const [faqs, setFaqs] = useState<ProductFaqItem[]>(
    isCreate
      ? [{ id: "faq-1", question: "", answer: "" }]
      : product.faqs,
  );
  const [datasheetOpen, setDatasheetOpen] = useState(
    Boolean(product?.datasheet?.url),
  );
  const [datasheetTitle, setDatasheetTitle] = useState(
    product?.datasheet?.title ?? "",
  );
  const [datasheetUrl, setDatasheetUrl] = useState(
    product?.datasheet?.url ?? "",
  );
  const [relatedOpen, setRelatedOpen] = useState(
    Boolean(product && product.relatedSlugs.length > 0),
  );
  const [relatedSlugs, setRelatedSlugs] = useState<string[]>(
    product?.relatedSlugs ?? [],
  );

  const otherProducts = allProducts.filter((item) => item.slug !== product?.slug);
  const displaySlug = slug || (isCreate ? "new-product" : product.slug);
  const selectedGroup = groups.find((g) => g.slug === groupSlug) ?? groups[0];
  const subCategoryOptions = Array.from(
    new Set(
      allProducts
        .filter((item) => item.categorySlug === groupSlug)
        .map((item) => item.subCategory)
        .filter(Boolean),
    ),
  );

  function handleSelectCategory(nextSlug: string) {
    setGroupSlug(nextSlug);
    const nextSubs = allProducts
      .filter((item) => item.categorySlug === nextSlug)
      .map((item) => item.subCategory);
    if (!nextSubs.includes(subCategory)) {
      setSubCategory("");
    }
  }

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

  function addSpecRow() {
    setSpecs((prev) => [
      ...prev,
      { id: `spec-${Date.now()}`, label: "", value: "" },
    ]);
  }

  function updateSpec(id: string, field: "label" | "value", value: string) {
    setSpecs((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  }

  function removeSpec(id: string) {
    setSpecs((prev) => prev.filter((row) => row.id !== id));
  }

  function addFaqItem() {
    setFaqs((prev) => [
      ...prev,
      { id: `faq-${Date.now()}`, question: "", answer: "" },
    ]);
  }

  function updateFaq(id: string, field: "question" | "answer", value: string) {
    setFaqs((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  }

  function removeFaq(id: string) {
    setFaqs((prev) => prev.filter((item) => item.id !== id));
  }

  function toggleRelated(targetSlug: string) {
    setRelatedSlugs((prev) =>
      prev.includes(targetSlug)
        ? prev.filter((s) => s !== targetSlug)
        : [...prev, targetSlug],
    );
  }

  async function handleSave(nextStatus: ProductStatus) {
    if (isSaving || isUploading) return;
    if (image.startsWith("blob:")) {
      showStatusToast({
        title: "Wait for the photo upload to finish before saving.",
        icon: HiOutlineXMark,
      });
      return;
    }
    if (datasheetUrl.trim().length > 0 && datasheetTitle.trim().length === 0) {
      showStatusToast({
        title: "Enter a title for the datasheet before saving.",
        icon: HiOutlineXMark,
      });
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        name,
        slug: slug || toSlug(name),
        categorySlug: groupSlug,
        subCategory,
        summary,
        image,
        status: nextStatus,
        featured,
        specs,
        datasheet:
          datasheetUrl.trim().length > 0
            ? { title: datasheetTitle.trim(), url: datasheetUrl.trim() }
            : null,
        faqs,
        relatedSlugs,
      };
      const result = isCreate
        ? await createProductAction(payload)
        : await updateProductAction(product.id, payload);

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
          adminCopy.statuses.product[result.data.status] ?? result.data.status,
        icon: HiOutlineCheckCircle,
      });

      if (isCreate) {
        router.push(routes.admin.catalogueProductDetail(result.data.id));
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
                ? routes.admin.catalogueProducts
                : routes.admin.catalogueProductDetail(product.id)
            }
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            <HiOutlineArrowLeft className="size-4" />
            <span className="underline-offset-4 hover:underline">
              {adminCopy.products.title}
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {!isCreate ? (
              <Link
                href={routes.public.product(product.slug)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <span>{copy.openPublic}</span>
                <HiOutlineArrowUpRight className="size-3.5" />
              </Link>
            ) : null}
            <p className="text-xs font-medium text-muted-foreground">
              You&apos;re editing the page buyers will see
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
                  alt={name || "Product cover preview"}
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
                  Click to upload or pick from existing photos below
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
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {IMAGE_PRESETS.map((src) => {
                const selected = image === src;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => {
                      setImage(src);
                      setShowPresets(false);
                    }}
                    className={cn(
                      "relative aspect-square overflow-hidden rounded-xl border-2 transition-all",
                      selected
                        ? "border-primary ring-2 ring-primary/30"
                        : "border-transparent hover:border-primary/40",
                    )}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="80px"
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
          {/* Left column: Category, Name, Summary, FAQs */}
          <div className="flex flex-col gap-7 lg:col-span-7">
            {/* Inline category › sub-category dropdowns */}
            <div className="flex flex-wrap items-center gap-2 border-b border-dashed border-primary/30 pb-3">
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={copy.groupLabel}
                  className="inline-flex h-8 items-center gap-2 rounded-full bg-primary/10 pr-3 pl-3.5 text-xs font-semibold text-primary transition-colors outline-none hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  <span>{selectedGroup?.name ?? copy.groupLabel}</span>
                  <SmallTriangleIcon className="size-2 text-primary/80" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="w-56 rounded-2xl border-border/70 p-2 shadow-lg"
                >
                  {groups.map((group) => {
                    const active = group.slug === groupSlug;
                    return (
                      <button
                        key={group.slug}
                        type="button"
                        onClick={() => handleSelectCategory(group.slug)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors",
                          active
                            ? "bg-primary/10 font-semibold text-primary"
                            : "text-foreground hover:bg-muted/70",
                        )}
                      >
                        <span>{group.name}</span>
                        {active ? <HiCheck className="size-4 text-primary" /> : null}
                      </button>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              <span aria-hidden="true" className="text-xs text-muted-foreground">
                ›
              </span>

              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={copy.subCategoryLabel}
                  className={cn(
                    "inline-flex h-8 items-center gap-2 rounded-full border pr-3 pl-3.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                    subCategory
                      ? "border-border/70 bg-card text-foreground hover:border-primary/40"
                      : "border-dashed border-primary/35 bg-background text-muted-foreground hover:border-primary/60 hover:text-foreground",
                  )}
                >
                  <span>{subCategory || "Select sub-category"}</span>
                  <SmallTriangleIcon className="size-2 opacity-70" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="max-h-72 w-56 overflow-y-auto rounded-2xl border-border/70 p-2 shadow-lg"
                >
                  {subCategoryOptions.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-muted-foreground">
                      No sub-categories yet
                    </p>
                  ) : (
                    subCategoryOptions.map((option) => {
                      const active = option === subCategory;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setSubCategory(option)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors",
                            active
                              ? "bg-primary/10 font-semibold text-primary"
                              : "text-foreground hover:bg-muted/70",
                          )}
                        >
                          <span>{option}</span>
                          {active ? (
                            <HiCheck className="size-4 text-primary" />
                          ) : null}
                        </button>
                      );
                    })
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Inline product title */}
            <input
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Name your product"
              aria-label={copy.nameLabel}
              className="w-full border-b border-dashed border-primary/30 bg-transparent pb-3 text-3xl font-bold tracking-tight text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-primary sm:text-4xl"
            />

            {/* Inline summary */}
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe it in a sentence or two"
              aria-label={copy.summaryLabel}
              className="w-full resize-none border-b border-dashed border-primary/30 bg-transparent pb-3 text-base leading-relaxed text-foreground placeholder:text-muted-foreground/75 outline-none focus:border-primary"
            />

            {/* Questions buyers ask (FAQs) */}
            <section className="flex flex-col gap-4 pt-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold tracking-tight text-foreground">
                  Questions buyers ask
                </h2>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {faqs.length}
                </span>
              </div>

              <div className="space-y-4">
                {faqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="group relative flex flex-col gap-2 pr-8"
                  >
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        updateFaq(faq.id, "question", e.target.value)
                      }
                      placeholder="Type a question"
                      className="w-full border-b border-dashed border-primary/30 bg-transparent pb-2 text-sm font-semibold text-foreground placeholder:font-normal placeholder:text-muted-foreground/75 outline-none focus:border-primary"
                    />
                    <input
                      type="text"
                      value={faq.answer}
                      onChange={(e) =>
                        updateFaq(faq.id, "answer", e.target.value)
                      }
                      placeholder="Type the answer"
                      className="w-full border-b border-dashed border-primary/30 bg-transparent pb-2 text-sm text-muted-foreground placeholder:text-muted-foreground/70 outline-none focus:border-primary focus:text-foreground"
                    />
                    {faqs.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeFaq(faq.id)}
                        aria-label="Remove FAQ"
                        className="absolute top-0 right-0 flex size-7 items-center justify-center rounded-full text-muted-foreground opacity-60 transition-colors hover:bg-muted hover:text-destructive hover:opacity-100"
                      >
                        <HiOutlineTrash className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              <div>
                <button
                  type="button"
                  onClick={addFaqItem}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-primary/10 px-4 text-xs leading-none font-semibold text-primary transition-colors hover:bg-primary/15"
                >
                  <HiOutlinePlus className="size-3.5 shrink-0" />
                  <span className="leading-none translate-y-[1px]">Add question</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right column: Specifications, Downloads and related */}
          <div className="flex flex-col gap-8 lg:col-span-5">
            {/* Specifications */}
            <section className="flex flex-col gap-4">
              <h2 className="text-base font-bold tracking-tight text-foreground">
                Specifications
              </h2>

              <div className="space-y-3">
                {specs.map((row) => (
                  <div
                    key={row.id}
                    className="group relative grid grid-cols-[1fr_1.4fr] items-center gap-3 pr-7"
                  >
                    <input
                      type="text"
                      value={row.label}
                      onChange={(e) =>
                        updateSpec(row.id, "label", e.target.value)
                      }
                      placeholder="Label"
                      className="w-full border-b border-dashed border-primary/30 bg-transparent pb-2 text-sm font-medium text-muted-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary focus:text-foreground"
                    />
                    <input
                      type="text"
                      value={row.value}
                      onChange={(e) =>
                        updateSpec(row.id, "value", e.target.value)
                      }
                      placeholder="Add value"
                      className="w-full border-b border-dashed border-primary/30 bg-transparent pb-2 text-sm font-semibold text-foreground placeholder:font-normal placeholder:text-muted-foreground/65 outline-none focus:border-primary"
                    />
                    {specs.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => removeSpec(row.id)}
                        aria-label="Remove specification"
                        className="absolute right-0 bottom-1.5 flex size-6 items-center justify-center rounded-full text-muted-foreground opacity-50 transition-colors hover:bg-muted hover:text-destructive hover:opacity-100"
                      >
                        <HiOutlineXMark className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              <div>
                <button
                  type="button"
                  onClick={addSpecRow}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-primary/10 px-4 text-xs leading-none font-semibold text-primary transition-colors hover:bg-primary/15"
                >
                  <HiOutlinePlus className="size-3.5 shrink-0" />
                  <span className="leading-none translate-y-[1px]">Add specification</span>
                </button>
              </div>
            </section>

            {/* Downloads and related */}
            <section className="flex flex-col gap-4">
              <h2 className="text-base font-bold tracking-tight text-foreground">
                Downloads and related
              </h2>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDatasheetOpen((v) => !v)}
                  className={cn(
                    "inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-4 text-xs leading-none font-semibold transition-colors",
                    datasheetOpen || datasheetUrl
                      ? "bg-sidebar text-sidebar-foreground"
                      : "bg-primary/10 text-primary hover:bg-primary/15",
                  )}
                >
                  <HiOutlineDocumentText className="size-3.5 shrink-0" />
                  <span className="leading-none translate-y-[1px]">Datasheet PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRelatedOpen((v) => !v)}
                  className={cn(
                    "inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-4 text-xs leading-none font-semibold transition-colors",
                    relatedOpen || relatedSlugs.length > 0
                      ? "bg-sidebar text-sidebar-foreground"
                      : "bg-primary/10 text-primary hover:bg-primary/15",
                  )}
                >
                  <HiOutlinePlus className="size-3.5 shrink-0" />
                  <span className="leading-none translate-y-[1px]">
                    Related products
                    {relatedSlugs.length > 0 ? ` (${relatedSlugs.length})` : ""}
                  </span>
                </button>
              </div>

              {datasheetOpen ? (
                <div className="space-y-2.5 rounded-2xl border border-border/60 bg-muted/25 p-4">
                  <input
                    type="text"
                    value={datasheetTitle}
                    onChange={(e) => setDatasheetTitle(e.target.value)}
                    placeholder={copy.datasheetNamePlaceholder}
                    className="w-full border-b border-dashed border-primary/30 bg-transparent pb-1.5 text-sm font-medium text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-primary"
                  />
                  <input
                    type="text"
                    value={datasheetUrl}
                    onChange={(e) => setDatasheetUrl(e.target.value)}
                    placeholder={copy.datasheetUrlPlaceholder}
                    className="w-full border-b border-dashed border-primary/30 bg-transparent pb-1.5 font-mono text-xs text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-primary"
                  />
                  {datasheetUrl ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDatasheetTitle("");
                        setDatasheetUrl("");
                      }}
                      className="text-xs font-medium text-destructive hover:underline"
                    >
                      {copy.datasheetClear}
                    </button>
                  ) : null}
                </div>
              ) : null}

              {relatedOpen ? (
                <div className="flex flex-wrap gap-1.5 rounded-2xl border border-border/60 bg-muted/25 p-4">
                  {otherProducts.map((item) => {
                    const selected = relatedSlugs.includes(item.slug);
                    return (
                      <button
                        key={item.slug}
                        type="button"
                        onClick={() => toggleRelated(item.slug)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border/70 bg-card text-foreground hover:border-primary/40",
                        )}
                      >
                        {selected ? <HiCheck className="size-3" /> : null}
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </section>
          </div>
        </div>

        {/* Bottom action bar */}
        <div className="mt-0 flex flex-wrap items-center justify-between gap-3 rounded-full bg-sidebar py-2 pr-2 pl-5 text-sidebar-foreground shadow-lg">
          <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-sidebar-foreground/85">
            <span className="font-semibold text-sidebar-foreground">
              {adminCopy.statuses.product[status] ?? status}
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
              aria-pressed={featured}
              onClick={() => setFeatured((prev) => !prev)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors",
                featured
                  ? "border-primary/40 bg-primary text-primary-foreground"
                  : "border-sidebar-foreground/20 bg-transparent text-sidebar-foreground/85 hover:bg-sidebar-foreground/10",
              )}
            >
              {featured ? <HiCheck className="size-3.5" /> : null}
              <span>Featured</span>
            </button>
            <button
              type="button"
              disabled={isSaving || isUploading}
              onClick={() => handleSave("draft")}
              className="inline-flex h-9 items-center justify-center rounded-full bg-card px-4 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-secondary disabled:opacity-60"
            >
              {isUploading
                ? "Uploading..."
                : isSaving
                  ? "Saving..."
                  : "Save draft"}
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
                    ? "Publish product"
                    : "Save & publish"}
            </button>
          </div>
        </div>
    </div>
  );
}

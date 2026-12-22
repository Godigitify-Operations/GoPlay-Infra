"use client";

import { Button } from "@goplay/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@goplay/ui/components/dialog";
import { Input } from "@goplay/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@goplay/ui/components/select";
import { Skeleton } from "@goplay/ui/components/skeleton";
import { cn } from "@goplay/ui/lib/utils";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  FileText,
  Film,
  Folder,
  ImagePlus,
  Loader2,
  X,
} from "lucide-react";
import { createContext, useContext, useId, useRef, useState, type ReactNode } from "react";
import { Controller, useFormContext, useWatch, type FieldValues } from "react-hook-form";
import { toast } from "sonner";

import { Field } from "@/components/admin/fields";
import { adminApi, unwrap, type Schemas } from "@/lib/admin/api";
import { keys } from "@/lib/admin/hooks";
import { DEFAULT_MEDIA_FOLDER, MEDIA_FOLDER_ROOTS, sectionFolder } from "@/lib/media-folders";
import { useUploadThing } from "@/lib/uploadthing";

export type Media = Schemas["MediaOut"];
type MediaKind = Schemas["MediaType"];

/** Small preview of any media item. Images are shown; other files get an icon. */
export function MediaThumb({ media, className }: { media: Media; className?: string }) {
  const base = cn(
    "bg-muted flex aspect-square items-center justify-center overflow-hidden rounded-md",
    className,
  );
  if (media.type === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- admin thumbnails, any UploadThing URL
      <img
        src={media.url}
        alt={media.alt ?? ""}
        loading="lazy"
        className={cn(base, "object-cover")}
      />
    );
  }
  const Icon = media.type === "video" ? Film : media.type === "model_3d" ? Box : FileText;
  return (
    <div className={base}>
      <Icon className="size-8 text-muted-foreground" aria-hidden />
    </div>
  );
}

// --- Folders -----------------------------------------------------------------

/** The folder for files picked or uploaded inside an edit form (e.g. "products/cricket/cricket-turf"). */
const MediaFolderContext = createContext<string | null>(null);

export function useMediaFolderScope(): string | null {
  return useContext(MediaFolderContext);
}

/**
 * Wrap an edit form's fields: media pickers inside open on this folder and upload into it.
 * `folder` gets the live form values, so a new item's folder follows its slug as it is typed.
 */
export function MediaFolderScope<T extends FieldValues = FieldValues>({
  folder,
  children,
}: {
  folder: (values: T) => string | null;
  children: ReactNode;
}) {
  const values = useWatch() as T;
  return <MediaFolderContext value={folder(values)}>{children}</MediaFolderContext>;
}

export function useMediaFolders() {
  return useQuery({
    queryKey: ["admin", "media", "folders"],
    queryFn: () => unwrap(adminApi.GET("/api/admin/media/folders")),
  });
}

/** Folders to offer: the fixed top-level ones, every folder with files, and any extras. */
export function useFolderOptions(extra: (string | null | undefined)[] = []): string[] {
  const { data } = useMediaFolders();
  const all = new Set<string>([
    ...MEDIA_FOLDER_ROOTS.map((r) => r.value),
    ...(data ?? []).map((f) => f.folder),
    ...extra.filter((f): f is string => !!f),
  ]);
  return [...all].sort();
}

export function folderLabel(folder: string): string {
  const root = MEDIA_FOLDER_ROOTS.find((r) => r.value === folder);
  return root ? root.label : folder;
}

const ALL_FOLDERS = "__all__";

/** Folder filter; "All folders" is `null`. Subfolders are indented. */
export function FolderSelect({
  value,
  onChange,
  extra,
  className,
}: {
  value: string | null;
  onChange: (folder: string | null) => void;
  extra?: (string | null | undefined)[];
  className?: string;
}) {
  const options = useFolderOptions([value, ...(extra ?? [])]);
  const { data } = useMediaFolders();
  const counts = new Map((data ?? []).map((f) => [f.folder, f.count]));
  return (
    <Select
      value={value ?? ALL_FOLDERS}
      onValueChange={(v) => onChange(v === ALL_FOLDERS ? null : v)}
    >
      <SelectTrigger className={cn("w-64 bg-background", className)} aria-label="Folder">
        <Folder className="text-muted-foreground" aria-hidden />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL_FOLDERS}>All folders</SelectItem>
        {options.map((f) => {
          const depth = f.split("/").length - 1;
          return (
            <SelectItem key={f} value={f}>
              <span style={{ paddingLeft: depth * 12 }}>
                {depth ? f.split("/").at(-1) : folderLabel(f)}
              </span>
              {counts.get(f) ? (
                <span className="text-xs text-muted-foreground">{counts.get(f)}</span>
              ) : null}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

/** Upload button: sends files to UploadThing into `folder`; the server saves the records. */
export function UploadButton({
  folder,
  onUploaded,
}: {
  folder: string;
  onUploaded?: (ids: number[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { startUpload, isUploading } = useUploadThing("media", {
    onClientUploadComplete: (files) => {
      const ids = files.map((f) => f.serverData.mediaId);
      toast.success(`${ids.length} file(s) uploaded`);
      void queryClient.invalidateQueries({ queryKey: ["admin", "media"] });
      onUploaded?.(ids);
    },
    onUploadError: (error) => {
      toast.error(error.message || "Upload failed");
    },
  });
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept="image/*,application/pdf,video/*,.glb,model/gltf-binary"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) void startUpload(files, { folder });
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        onClick={() => input.current?.click()}
        disabled={isUploading}
        title={`Uploads go to ${folder}`}
      >
        {isUploading ? <Loader2 className="animate-spin" /> : <ImagePlus />}
        {isUploading ? "Uploading…" : "Upload files"}
      </Button>
      <span className="text-xs text-muted-foreground">
        to <span className="font-medium text-foreground">{folder}</span>
      </span>
    </>
  );
}

export function useMediaPage(params: {
  q: string;
  type: MediaKind | null;
  folder?: string | null;
  page: number;
}) {
  return useQuery({
    queryKey: keys.media(params),
    queryFn: () =>
      unwrap(
        adminApi.GET("/api/admin/media", {
          params: {
            query: {
              q: params.q || undefined,
              type: params.type ?? undefined,
              folder: params.folder ?? undefined,
              page: params.page,
            },
          },
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

/** Browse the library and pick one or more files (or upload new ones). */
export function MediaLibraryDialog({
  open,
  onOpenChange,
  multiple,
  accept,
  initial = [],
  folder: startFolder = null,
  onDone,
}: {
  folder?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  multiple?: boolean;
  accept?: MediaKind;
  initial?: Media[];
  onDone: (picked: Media[]) => void;
}) {
  const scope = startFolder;
  const [q, setQ] = useState("");
  const [folder, setFolder] = useState<string | null>(scope);
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<Media[]>(initial);
  const { data, isLoading } = useMediaPage({ q, type: accept ?? null, folder, page });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  const toggle = (m: Media) =>
    setPicked((cur) =>
      cur.some((p) => p.id === m.id)
        ? cur.filter((p) => p.id !== m.id)
        : multiple
          ? [...cur, m]
          : [m],
    );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Media library</DialogTitle>
          <DialogDescription>
            {multiple ? "Pick files in the order they should appear." : "Pick one file."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Search by file name or alt text"
            value={q}
            className="max-w-xs"
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
          <FolderSelect
            value={folder}
            extra={[scope]}
            onChange={(f) => {
              setFolder(f);
              setPage(1);
            }}
          />
          <div className="ml-auto flex items-center gap-2">
            <UploadButton
              folder={folder ?? scope ?? DEFAULT_MEDIA_FOLDER}
              onUploaded={() => setPage(1)}
            />
          </div>
        </div>
        <div className="grid max-h-[55vh] grid-cols-3 gap-3 overflow-y-auto p-1 sm:grid-cols-5 lg:grid-cols-6">
          {isLoading
            ? Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="aspect-square" />)
            : data?.items.map((m) => {
                const index = picked.findIndex((p) => p.id === m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggle(m)}
                    aria-pressed={index >= 0}
                    title={m.file_name ?? undefined}
                    className={cn(
                      "relative rounded-md text-left ring-offset-2 outline-none focus-visible:ring-2",
                      index >= 0 ? "ring-2 ring-primary" : "hover:opacity-90",
                    )}
                  >
                    <MediaThumb media={m} />
                    <span className="mt-1 block truncate text-xs text-muted-foreground">
                      {m.file_name ?? `File ${m.id}`}
                    </span>
                    {index >= 0 && multiple ? (
                      <span className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                        {index + 1}
                      </span>
                    ) : null}
                  </button>
                );
              })}
          {data && data.items.length === 0 ? (
            <p className="col-span-full py-8 text-center text-sm text-muted-foreground">
              {folder ? `No files in ${folder} yet.` : "No files yet."} Upload some to get started.
            </p>
          ) : null}
        </div>
        <DialogFooter className="items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              <ArrowLeft />
            </Button>
            Page {page} of {pages}
            <Button
              type="button"
              size="icon-sm"
              variant="outline"
              aria-label="Next page"
              disabled={page >= pages}
              onClick={() => setPage(page + 1)}
            >
              <ArrowRight />
            </Button>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                onDone(picked);
                onOpenChange(false);
              }}
            >
              Use {picked.length || ""} selected
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * One file (hero image, datasheet ...). The form stores only the id; `initial`
 * is the media object from the API so the preview shows straight away.
 */
export function MediaField({
  name,
  label,
  hint,
  accept,
  initial,
  section,
}: {
  name: string;
  label: string;
  hint?: string;
  accept?: MediaKind;
  initial?: Media | null;
  /** Section folder under the form's folder, e.g. "hero" or "documents". */
  section?: string;
}) {
  const id = useId();
  const folder = sectionFolder(useMediaFolderScope(), section);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<Media | null>(initial ?? null);
  const { control } = useFormContext();
  return (
    <Field id={id} name={name} label={label} hint={hint}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <div className="flex items-center gap-3">
            {field.value && current ? (
              <MediaThumb media={current} className="size-20" />
            ) : field.value ? (
              <div className="flex size-20 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                File #{String(field.value)}
              </div>
            ) : (
              <div className="flex size-20 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                None
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <Button
                id={id}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setOpen(true)}
              >
                {field.value ? "Change" : "Choose"}
              </Button>
              {field.value ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    field.onChange(null);
                    setCurrent(null);
                  }}
                >
                  Remove
                </Button>
              ) : null}
            </div>
            {open ? (
              <MediaLibraryDialog
                open
                onOpenChange={setOpen}
                accept={accept}
                folder={folder}
                initial={current ? [current] : []}
                onDone={(picked) => {
                  const m = picked[0] ?? null;
                  setCurrent(m);
                  field.onChange(m?.id ?? null);
                }}
              />
            ) : null}
          </div>
        )}
      />
    </Field>
  );
}

/** An ordered gallery of files; the form stores the ids in order. */
export function GalleryField({
  name,
  label,
  hint,
  initial = [],
  section = "gallery",
}: {
  name: string;
  label: string;
  hint?: string;
  initial?: Media[];
  section?: string;
}) {
  const id = useId();
  const folder = sectionFolder(useMediaFolderScope(), section);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Media[]>(initial);
  const { control } = useFormContext();
  return (
    <Field id={id} name={name} label={label} hint={hint}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => {
          const update = (next: Media[]) => {
            setItems(next);
            field.onChange(next.map((m) => m.id));
          };
          const move = (from: number, to: number) => {
            const next = [...items];
            const [m] = next.splice(from, 1);
            if (m) next.splice(to, 0, m);
            update(next);
          };
          return (
            <div className="grid gap-2">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {items.map((m, i) => (
                  <div key={m.id} className="group relative">
                    <MediaThumb media={m} />
                    <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100">
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="secondary"
                        aria-label="Move left"
                        disabled={i === 0}
                        onClick={() => move(i, i - 1)}
                      >
                        <ArrowLeft />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="secondary"
                        aria-label="Remove"
                        onClick={() => update(items.filter((x) => x.id !== m.id))}
                      >
                        <X />
                      </Button>
                      <Button
                        type="button"
                        size="icon-xs"
                        variant="secondary"
                        aria-label="Move right"
                        disabled={i === items.length - 1}
                        onClick={() => move(i, i + 1)}
                      >
                        <ArrowRight />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <Button
                  id={id}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(true)}
                >
                  <ImagePlus /> {items.length ? "Edit gallery" : "Add images"}
                </Button>
              </div>
              {open ? (
                <MediaLibraryDialog
                  open
                  onOpenChange={setOpen}
                  multiple
                  folder={folder}
                  initial={items}
                  onDone={update}
                />
              ) : null}
            </div>
          );
        }}
      />
    </Field>
  );
}

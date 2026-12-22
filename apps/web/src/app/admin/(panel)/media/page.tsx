"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@goplay/ui/components/alert-dialog";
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
import { Label } from "@goplay/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@goplay/ui/components/select";
import { Skeleton } from "@goplay/ui/components/skeleton";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "@goplay/ui/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Copy,
  FolderInput as MoveIcon,
  Trash2,
} from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/admin-shell";
import {
  FolderSelect,
  MediaThumb,
  UploadButton,
  useFolderOptions,
  useMediaPage,
  type Media,
} from "@/components/admin/media";
import { adminApi, ApiError, unwrap, type Schemas } from "@/lib/admin/api";
import { useCan } from "@/lib/admin/hooks";
import { DEFAULT_MEDIA_FOLDER, isMediaFolder } from "@/lib/media-folders";

const ALL = "all";
const TYPES: { value: Schemas["MediaType"]; label: string }[] = [
  { value: "image", label: "Images" },
  { value: "document", label: "Documents" },
  { value: "video", label: "Videos" },
  { value: "model_3d", label: "3D models" },
];

/** Folder text box with suggestions; new subfolders (e.g. projects/dps-noida) can be typed. */
function FolderInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const options = useFolderOptions();
  const valid = isMediaFolder(value);
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>Folder</Label>
      <Input
        id={id}
        list={`${id}-list`}
        value={value}
        disabled={disabled}
        aria-invalid={!valid}
        onChange={(e) => onChange(e.target.value.trim().toLowerCase())}
        placeholder="e.g. products/cricket/cricket-turf"
      />
      <datalist id={`${id}-list`}>
        {options.map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>
      <p className={cn("text-xs", valid ? "text-muted-foreground" : "text-destructive")}>
        {valid
          ? "The file keeps this path in its name on UploadThing too."
          : "Start with products, services, projects, industries, site, clients, testimonials, certifications, documents, shop or misc; then up to 3 lowercase parts like cricket or cricket-turf."}
      </p>
    </div>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function MediaPage() {
  const canWrite = useCan("media:write");
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [type, setType] = useState<string>(ALL);
  const [folder, setFolder] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Media | null>(null);
  const [alt, setAlt] = useState("");
  const [fileFolder, setFileFolder] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const [moveOpen, setMoveOpen] = useState(false);
  const [moveTo, setMoveTo] = useState("");
  const { data, isLoading } = useMediaPage({
    q,
    type: type === ALL ? null : (type as Schemas["MediaType"]),
    folder,
    page,
  });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "media"] });

  const saveAlt = useMutation({
    mutationFn: (m: Media) =>
      unwrap(
        adminApi.PATCH("/api/admin/media/{media_id}", {
          params: { path: { media_id: m.id } },
          body: { alt, ...(fileFolder !== m.folder ? { folder: fileFolder } : {}) },
        }),
      ),
    onSuccess: async () => {
      toast.success("Saved");
      setSelected(null);
      await refresh();
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Saving failed"),
  });
  const move = useMutation({
    mutationFn: () =>
      unwrap(adminApi.POST("/api/admin/media/move", { body: { ids: picked, folder: moveTo } })),
    onSuccess: async () => {
      toast.success(`Moved ${picked.length} file(s) to ${moveTo}`);
      setMoveOpen(false);
      setPicked([]);
      setPicking(false);
      await refresh();
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Move failed"),
  });
  const remove = useMutation({
    mutationFn: (m: Media) =>
      unwrap(
        adminApi.DELETE("/api/admin/media/{media_id}", { params: { path: { media_id: m.id } } }),
      ),
    onSuccess: async () => {
      toast.success("Deleted");
      setConfirmDelete(false);
      setSelected(null);
      await refresh();
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Delete failed"),
  });

  return (
    <>
      <PageHeader
        title="Media"
        description="Photos, datasheets, videos and 3D models, sorted into folders."
        actions={
          canWrite ? (
            <div className="flex items-center gap-2">
              <UploadButton folder={folder ?? DEFAULT_MEDIA_FOLDER} onUploaded={() => setPage(1)} />
            </div>
          ) : null
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input
          placeholder="Search by file name or alt text"
          aria-label="Search media"
          className="max-w-xs bg-background"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <FolderSelect
          value={folder}
          onChange={(f) => {
            setFolder(f);
            setPage(1);
          }}
        />
        <Select
          value={type}
          onValueChange={(v) => {
            setType(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-40 bg-background" aria-label="File type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All files</SelectItem>
            {TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {canWrite ? (
          <div className="ml-auto flex items-center gap-2">
            {picking ? (
              <>
                <span className="text-sm text-muted-foreground">{picked.length} selected</span>
                <Button
                  size="sm"
                  disabled={!picked.length}
                  onClick={() => {
                    setMoveTo(folder ?? "");
                    setMoveOpen(true);
                  }}
                >
                  <MoveIcon /> Move to folder
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setPicking(false);
                    setPicked([]);
                  }}
                >
                  Cancel
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setPicking(true)}>
                <CheckSquare /> Select files
              </Button>
            )}
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {isLoading
          ? Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="aspect-square" />)
          : data?.items.map((m) => (
              <button
                key={m.id}
                type="button"
                className="text-left"
                aria-pressed={picking ? picked.includes(m.id) : undefined}
                onClick={() => {
                  if (picking) {
                    setPicked((cur) =>
                      cur.includes(m.id) ? cur.filter((id) => id !== m.id) : [...cur, m.id],
                    );
                    return;
                  }
                  setSelected(m);
                  setAlt(m.alt ?? "");
                  setFileFolder(m.folder);
                }}
              >
                <MediaThumb
                  media={m}
                  className={cn(
                    "ring-offset-2",
                    picking && picked.includes(m.id)
                      ? "ring-2 ring-primary"
                      : "hover:ring-2 hover:ring-primary",
                  )}
                />
                <span className="mt-1 block truncate text-xs">{m.file_name ?? `File ${m.id}`}</span>
                <span className="block truncate text-xs text-muted-foreground" title={m.folder}>
                  {m.folder}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {formatSize(m.size_bytes)}
                  {m.type === "image" && !m.alt ? " · no alt text" : ""}
                </span>
              </button>
            ))}
      </div>
      {data && data.items.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {folder ? `No files in ${folder} yet.` : "No files yet."}
        </p>
      ) : null}
      <div className="mt-4 flex items-center justify-end gap-2 text-sm">
        <Button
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
          size="icon-sm"
          variant="outline"
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => setPage(page + 1)}
        >
          <ArrowRight />
        </Button>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        {selected ? (
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="truncate">
                {selected.file_name ?? `File ${selected.id}`}
              </DialogTitle>
              <DialogDescription>
                {selected.mime_type} · {formatSize(selected.size_bytes)} · uploaded{" "}
                {new Date(selected.created_at).toLocaleDateString("en-IN")}
              </DialogDescription>
            </DialogHeader>
            <MediaThumb media={selected} className="max-h-72 w-full object-contain" />
            <div className="grid gap-1.5">
              <Label htmlFor="alt">Alt text</Label>
              <Input
                id="alt"
                value={alt}
                disabled={!canWrite}
                onChange={(e) => setAlt(e.target.value)}
                placeholder="Describe the image for screen readers and Google"
              />
            </div>
            <FolderInput value={fileFolder} onChange={setFileFolder} disabled={!canWrite} />
            <DialogFooter className="sm:justify-between">
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    void navigator.clipboard
                      .writeText(selected.url)
                      .then(() => toast.success("Link copied"))
                  }
                >
                  <Copy /> Copy link
                </Button>
                {canWrite ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-destructive"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 /> Delete
                  </Button>
                ) : null}
              </div>
              {canWrite ? (
                <Button
                  type="button"
                  disabled={saveAlt.isPending || !isMediaFolder(fileFolder)}
                  onClick={() => saveAlt.mutate(selected)}
                >
                  Save
                </Button>
              ) : null}
            </DialogFooter>
          </DialogContent>
        ) : null}
      </Dialog>

      <Dialog open={moveOpen} onOpenChange={setMoveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move {picked.length} file(s)</DialogTitle>
            <DialogDescription>
              The files keep their links; only their folder (and their name on UploadThing) changes.
            </DialogDescription>
          </DialogHeader>
          <FolderInput value={moveTo} onChange={setMoveTo} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setMoveOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={move.isPending || !isMediaFolder(moveTo)}
              onClick={() => move.mutate()}
            >
              Move
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this file?</AlertDialogTitle>
            <AlertDialogDescription>
              It will be removed from every gallery and page that uses it. This can&apos;t be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => selected && remove.mutate(selected)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

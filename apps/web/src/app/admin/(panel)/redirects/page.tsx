"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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
import { Skeleton } from "@goplay/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@goplay/ui/components/table";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Loader2, Plus, Trash2 } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { FormProvider, useForm, type Path } from "react-hook-form";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/admin-shell";
import { SelectField, TextField } from "@/components/admin/fields";
import { ApiError, adminApi, unwrap, type Schemas } from "@/lib/admin/api";
import { keys, useCan } from "@/lib/admin/hooks";
import { redirectSchema, type RedirectValues } from "@/lib/admin/schemas";

type Redirect = Schemas["RedirectDetail"];
const EMPTY: RedirectValues = { from_path: "", to_path: "", code: 301 };

export default function RedirectsPage() {
  const canWrite = useCan("redirects:write");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Redirect | "new" | null>(null);
  const search = useDeferredValue(q);
  const params = { q: search || undefined, page };
  const { data, isLoading, error } = useQuery({
    queryKey: keys.list("redirects", params),
    queryFn: () => unwrap(adminApi.GET("/api/admin/redirects", { params: { query: params } })),
    placeholderData: keepPreviousData,
  });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <>
      <PageHeader
        title="Redirects"
        description="Send old addresses to new ones. Created automatically when a published page's slug changes."
        actions={
          canWrite ? (
            <Button onClick={() => setEditing("new")}>
              <Plus /> New
            </Button>
          ) : null
        }
      />
      <Input
        placeholder="Search"
        aria-label="Search redirects"
        className="mb-4 max-w-xs bg-background"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setPage(1);
        }}
      />
      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>From</TableHead>
              <TableHead>To</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Visits</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 4 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={4}>
                      <Skeleton className="h-5" />
                    </TableCell>
                  </TableRow>
                ))
              : data?.items.map((r) => (
                  <TableRow key={r.id} className="cursor-pointer" onClick={() => setEditing(r)}>
                    <TableCell className="font-mono text-sm">
                      <button
                        type="button"
                        className="hover:underline"
                        onClick={() => setEditing(r)}
                      >
                        {r.from_path}
                      </button>
                    </TableCell>
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {r.to_path}
                    </TableCell>
                    <TableCell className="text-sm">
                      {r.code === 301 ? "Permanent" : "Temporary"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{r.hits}</TableCell>
                  </TableRow>
                ))}
            {data && data.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  No redirects yet.
                </TableCell>
              </TableRow>
            ) : null}
            {error ? (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-destructive">
                  {(error as ApiError).message}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{data ? `${data.total} total` : ""}</span>
        <div className="flex items-center gap-2">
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
      </div>
      {editing ? (
        <RedirectDialog
          key={editing === "new" ? "new" : editing.id}
          redirect={editing === "new" ? null : editing}
          canWrite={canWrite}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </>
  );
}

function RedirectDialog({
  redirect,
  canWrite,
  onClose,
}: {
  redirect: Redirect | null;
  canWrite: boolean;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const form = useForm<RedirectValues>({
    resolver: zodResolver(redirectSchema),
    defaultValues: redirect
      ? {
          from_path: redirect.from_path,
          to_path: redirect.to_path,
          code: redirect.code === 302 ? 302 : 301,
        }
      : EMPTY,
  });
  const done = async (message: string) => {
    toast.success(message);
    await queryClient.invalidateQueries({ queryKey: ["admin", "redirects"] });
    onClose();
  };
  const fail = (error: unknown) => {
    if (error instanceof ApiError) {
      for (const [field, message] of Object.entries(error.fields)) {
        form.setError(field as Path<RedirectValues>, { message });
      }
      toast.error(error.message);
    } else toast.error("Saving failed. Please try again.");
  };
  const save = useMutation({
    mutationFn: (body: RedirectValues) =>
      redirect
        ? unwrap(
            adminApi.PUT("/api/admin/redirects/{redirect_id}", {
              params: { path: { redirect_id: redirect.id } },
              body,
            }),
          )
        : unwrap(adminApi.POST("/api/admin/redirects", { body })),
    onSuccess: () => done(redirect ? "Saved" : "Created"),
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: () =>
      unwrap(
        adminApi.DELETE("/api/admin/redirects/{redirect_id}", {
          params: { path: { redirect_id: redirect!.id } },
        }),
      ),
    onSuccess: () => done("Deleted"),
    onError: fail,
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <FormProvider {...form}>
          <form
            noValidate
            onSubmit={form.handleSubmit((v) => save.mutate(v))}
            className="grid gap-4"
          >
            <DialogHeader>
              <DialogTitle>{redirect ? "Edit redirect" : "New redirect"}</DialogTitle>
              <DialogDescription>
                Visitors to the old address are sent to the new one.
              </DialogDescription>
            </DialogHeader>
            <fieldset disabled={!canWrite} className="grid gap-4">
              <TextField
                name="from_path"
                label="Old address"
                hint="A path on this site, e.g. /old-turf-page"
              />
              <TextField
                name="to_path"
                label="New address"
                hint="A path such as /services/artificial-turf, or https://…"
              />
              <SelectField
                name="code"
                label="Type"
                numeric
                choices={[
                  { value: "301", label: "Permanent (301): the page has moved for good" },
                  { value: "302", label: "Temporary (302)" },
                ]}
              />
            </fieldset>
            {canWrite ? (
              <DialogFooter className="gap-2 sm:justify-between">
                {redirect ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="text-destructive"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate()}
                  >
                    <Trash2 /> Delete
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" disabled={save.isPending}>
                  {save.isPending ? <Loader2 className="animate-spin" /> : null}
                  {redirect ? "Save" : "Create"}
                </Button>
              </DialogFooter>
            ) : null}
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@goplay/ui/components/alert-dialog";
import { Button } from "@goplay/ui/components/button";
import { cn } from "@goplay/ui/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@goplay/ui/components/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import {
  FormProvider,
  useForm,
  type DefaultValues,
  type FieldValues,
  type Path,
} from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { PageHeader } from "@/components/admin/admin-shell";
import { SelectField, NumberField } from "@/components/admin/fields";
import { ApiError } from "@/lib/admin/api";
import { useCan } from "@/lib/admin/hooks";
import { STATUSES } from "@/lib/admin/schemas";

/**
 * Create/edit page frame: loads values into a react-hook-form, validates with
 * Zod, saves through `save`, maps FastAPI field errors onto the inputs, and
 * offers delete. `children` are the entity's own fields.
 */
export function EntityForm<S extends z.ZodType<FieldValues, FieldValues>>({
  entity,
  title,
  basePath,
  permission,
  schema,
  defaultValues,
  isNew,
  save,
  remove,
  publicUrl,
  children,
  aside,
  ordered = true,
  publishing = true,
  backLink = true,
}: {
  entity: string;
  title: string;
  basePath: string;
  permission: string;
  schema: S;
  defaultValues: DefaultValues<z.input<S>>;
  isNew: boolean;
  save: (values: z.output<S>) => Promise<{ id: number }>;
  remove?: () => Promise<unknown>;
  publicUrl?: string | null;
  children: ReactNode;
  aside?: ReactNode;
  /** Show the "Order" field (items without a display order set it to false). */
  ordered?: boolean;
  /** Show the Status card (single-row forms like Site settings have no status). */
  publishing?: boolean;
  /** Show the "All ..." link back to the list. */
  backLink?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const canWrite = useCan(permission);
  const form = useForm<z.input<S>, unknown, z.output<S>>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onBlur",
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin"] });

  const saveMutation = useMutation({
    mutationFn: save,
    onSuccess: async (saved) => {
      toast.success(isNew ? "Created" : "Saved");
      await invalidate();
      if (isNew) router.replace(`${basePath}/${saved.id}`);
      else form.reset(form.getValues());
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fields)) {
          form.setError(field as Path<z.input<S>>, { message });
        }
        toast.error(error.message);
      } else {
        toast.error("Saving failed. Please try again.");
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => remove?.(),
    onSuccess: async () => {
      toast.success("Deleted");
      await invalidate();
      router.replace(basePath);
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Delete failed"),
  });

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}>
        {backLink ? (
          <Link
            href={basePath}
            className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
          >
            <ArrowLeft className="size-4" /> All {entity}
          </Link>
        ) : null}
        <PageHeader
          title={title}
          actions={
            <>
              {publicUrl ? (
                <Button variant="outline" asChild>
                  <a href={publicUrl} target="_blank" rel="noreferrer">
                    View page
                  </a>
                </Button>
              ) : null}
              {canWrite ? (
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? <Loader2 className="animate-spin" /> : null}
                  {isNew ? "Create" : "Save changes"}
                </Button>
              ) : null}
            </>
          }
        />
        <fieldset
          disabled={!canWrite}
          className={cn("grid gap-6", (publishing || aside) && "lg:grid-cols-[1fr_320px]")}
        >
          <div className="grid content-start gap-6">{children}</div>
          <div className="grid content-start gap-6">
            {publishing ? (
              <Card>
                <CardHeader>
                  <CardTitle>Publishing</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <SelectField
                    name="status"
                    label="Status"
                    choices={STATUSES.map((s) => ({
                      value: s,
                      label: s[0]!.toUpperCase() + s.slice(1),
                    }))}
                    hint="Only Published items appear on the website."
                  />
                  {ordered ? (
                    <NumberField name="sort_order" label="Order" hint="Lower numbers come first." />
                  ) : null}
                </CardContent>
              </Card>
            ) : null}
            {aside}
            {!isNew && remove && canWrite ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="outline" className="text-destructive">
                    <Trash2 /> Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this item?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This can&apos;t be undone. To hide it from the website but keep it, set the
                      status to Archived instead.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => deleteMutation.mutate()}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : null}
          </div>
        </fieldset>
      </form>
    </FormProvider>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">{children}</CardContent>
    </Card>
  );
}

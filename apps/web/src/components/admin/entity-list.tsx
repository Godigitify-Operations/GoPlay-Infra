"use client";

import { Button } from "@goplay/ui/components/button";
import { Input } from "@goplay/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@goplay/ui/components/select";
import { Skeleton } from "@goplay/ui/components/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@goplay/ui/components/table";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useState, type ReactNode } from "react";

import { PageHeader } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/admin/status-badge";
import type { ApiError } from "@/lib/admin/api";
import { keys, useCan } from "@/lib/admin/hooks";
import { STATUSES } from "@/lib/admin/schemas";

type Row = { id: number; status: string; updated_at: string };
export type ListPage<T> = { items: T[]; total: number; page: number; page_size: number };
export type ListParams = { q?: string; status?: (typeof STATUSES)[number]; page: number };
export type Column<T> = { header: string; cell: (row: T) => ReactNode; className?: string };

const ALL = "all";

/** Searchable, filterable, paged table that opens the edit form on click. */
export function EntityList<T extends Row>({
  entity,
  title,
  description,
  basePath,
  permission,
  columns,
  fetchPage,
  extraFilter,
}: {
  entity: string;
  title: string;
  description?: string;
  basePath: string;
  permission: string;
  columns: Column<T>[];
  fetchPage: (params: ListParams) => Promise<ListPage<T>>;
  extraFilter?: ReactNode;
}) {
  const router = useRouter();
  const canWrite = useCan(permission);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>(ALL);
  const [page, setPage] = useState(1);
  const search = useDeferredValue(q);
  const params: ListParams = {
    q: search || undefined,
    status: status === ALL ? undefined : (status as ListParams["status"]),
    page,
  };
  const { data, isLoading, error } = useQuery({
    queryKey: keys.list(entity, params),
    queryFn: () => fetchPage(params),
    placeholderData: keepPreviousData,
  });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={
          canWrite ? (
            <Button asChild>
              <Link href={`${basePath}/new`}>
                <Plus /> New
              </Link>
            </Button>
          ) : null
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input
          placeholder="Search"
          aria-label={`Search ${title.toLowerCase()}`}
          className="max-w-xs bg-background"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <Select
          value={status}
          onValueChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-40 bg-background" aria-label="Status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {extraFilter}
      </div>
      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.header} className={c.className}>
                  {c.header}
                </TableHead>
              ))}
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 6 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={columns.length + 2}>
                      <Skeleton className="h-5" />
                    </TableCell>
                  </TableRow>
                ))
              : data?.items.map((row) => (
                  <TableRow
                    key={row.id}
                    className="cursor-pointer"
                    onClick={() => router.push(`${basePath}/${row.id}`)}
                  >
                    {columns.map((c, i) => (
                      <TableCell key={c.header} className={c.className}>
                        {i === 0 ? (
                          <Link
                            href={`${basePath}/${row.id}`}
                            className="font-medium hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {c.cell(row)}
                          </Link>
                        ) : (
                          c.cell(row)
                        )}
                      </TableCell>
                    ))}
                    <TableCell>
                      <StatusBadge status={row.status} />
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {new Date(row.updated_at).toLocaleDateString("en-IN")}
                    </TableCell>
                  </TableRow>
                ))}
            {data && data.items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 2}
                  className="py-10 text-center text-muted-foreground"
                >
                  Nothing here yet.
                </TableCell>
              </TableRow>
            ) : null}
            {error ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 2}
                  className="py-10 text-center text-destructive"
                >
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
    </>
  );
}

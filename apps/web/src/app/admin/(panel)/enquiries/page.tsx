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
import { cn } from "@goplay/ui/lib/utils";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useState } from "react";

import { PageHeader } from "@/components/admin/admin-shell";
import {
  ENQUIRY_STATUSES,
  EnquiryStatusBadge,
  formatDateTime,
  type EnquiryStatus,
} from "@/components/admin/enquiry-status";
import { adminApi, unwrap, type ApiError } from "@/lib/admin/api";
import { keys } from "@/lib/admin/hooks";

const ALL = "all";

export default function EnquiriesPage() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<EnquiryStatus | typeof ALL>("new");
  const [type, setType] = useState<"quote" | "contact" | typeof ALL>(ALL);
  const [page, setPage] = useState(1);
  const search = useDeferredValue(q);
  const params = {
    q: search || undefined,
    status: status === ALL ? undefined : status,
    type: type === ALL ? undefined : type,
    page,
  };
  const { data, isLoading, error } = useQuery({
    queryKey: keys.list("enquiries", params),
    queryFn: () => unwrap(adminApi.GET("/api/admin/enquiries", { params: { query: params } })),
    placeholderData: keepPreviousData,
  });
  const counts = useQuery({
    queryKey: ["admin", "enquiries", "counts"],
    queryFn: () => unwrap(adminApi.GET("/api/admin/enquiries/counts")),
  });
  const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;
  const tabs = [{ value: ALL, label: "All" }, ...ENQUIRY_STATUSES] as const;

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Quote requests and contact messages from the website."
      />
      <div role="tablist" aria-label="Status" className="mb-4 flex flex-wrap gap-1">
        {tabs.map((t) => {
          const count =
            t.value === ALL
              ? counts.data?.reduce((n, c) => n + c.count, 0)
              : counts.data?.find((c) => c.status === t.value)?.count;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={status === t.value}
              onClick={() => {
                setStatus(t.value);
                setPage(1);
              }}
              className={cn(
                "rounded-full px-3 py-1 text-sm",
                status === t.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-background hover:bg-muted",
              )}
            >
              {t.label}
              {count !== undefined ? (
                <span className="ml-1 tabular-nums opacity-70">{count}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Input
          placeholder="Search name, email, phone, reference"
          aria-label="Search enquiries"
          className="max-w-sm bg-background"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <Select
          value={type}
          onValueChange={(v) => {
            setType(v as typeof type);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-40 bg-background" aria-label="Type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All types</SelectItem>
            <SelectItem value="quote">Quotes</SelectItem>
            <SelectItem value="contact">Contact</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="rounded-lg border bg-background">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Reference</TableHead>
              <TableHead>From</TableHead>
              <TableHead>About</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Assigned</TableHead>
              <TableHead className="text-right">Received</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 6 }, (_, i) => (
                  <TableRow key={i}>
                    <TableCell colSpan={6}>
                      <Skeleton className="h-5" />
                    </TableCell>
                  </TableRow>
                ))
              : data?.items.map((e) => (
                  <TableRow
                    key={e.id}
                    className="cursor-pointer"
                    onClick={() => router.push(`/admin/enquiries/${e.id}`)}
                  >
                    <TableCell className="font-mono text-sm">
                      <Link
                        href={`/admin/enquiries/${e.id}`}
                        className="hover:underline"
                        onClick={(ev) => ev.stopPropagation()}
                      >
                        {e.reference}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">{e.name}</span>
                      {e.organisation ? (
                        <span className="block text-xs text-muted-foreground">
                          {e.organisation}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {e.about ?? (e.type === "contact" ? "Contact message" : "General quote")}
                    </TableCell>
                    <TableCell>
                      <EnquiryStatusBadge status={e.status} />
                    </TableCell>
                    <TableCell className="text-sm">{e.assigned_to_name ?? "—"}</TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {formatDateTime(e.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
            {data && data.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No enquiries here.
                </TableCell>
              </TableRow>
            ) : null}
            {error ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-destructive">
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

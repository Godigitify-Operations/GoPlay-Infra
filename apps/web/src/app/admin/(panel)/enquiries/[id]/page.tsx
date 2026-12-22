"use client";

import { Button } from "@goplay/ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@goplay/ui/components/card";
import { Label } from "@goplay/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@goplay/ui/components/select";
import { Textarea } from "@goplay/ui/components/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/admin-shell";
import {
  ENQUIRY_STATUSES,
  EnquiryStatusBadge,
  enquiryStatusLabel,
  formatDateTime,
  type EnquiryStatus,
} from "@/components/admin/enquiry-status";
import { FormLoading } from "@/components/admin/form-loading";
import { ApiError, adminApi, unwrap, type Schemas } from "@/lib/admin/api";
import { keys, useCan } from "@/lib/admin/hooks";
import { budgetLabel } from "@/lib/budget";

type Enquiry = Schemas["EnquiryOut"];
const UNASSIGNED = "none";

export default function EnquiryPage() {
  const { id } = useParams<{ id: string }>();
  const enquiryId = Number(id);
  const item = useQuery({
    queryKey: keys.item("enquiries", enquiryId),
    queryFn: () =>
      unwrap(
        adminApi.GET("/api/admin/enquiries/{enquiry_id}", {
          params: { path: { enquiry_id: enquiryId } },
        }),
      ),
  });
  if (!item.data) return <FormLoading error={item.error} />;
  return <EnquiryView key={item.data.updated_at} enquiry={item.data} />;
}

function EnquiryView({ enquiry: e }: { enquiry: Enquiry }) {
  const queryClient = useQueryClient();
  const canWrite = useCan("enquiries:write");
  const [status, setStatus] = useState<EnquiryStatus>(e.status);
  const [assignee, setAssignee] = useState<string>(
    e.assigned_to_id ? String(e.assigned_to_id) : UNASSIGNED,
  );
  const [note, setNote] = useState("");
  const users = useQuery({
    queryKey: ["admin", "users", "options"],
    queryFn: () => unwrap(adminApi.GET("/api/admin/users/options")),
  });

  const assignedId = assignee === UNASSIGNED ? null : Number(assignee);
  const changed = status !== e.status || assignedId !== e.assigned_to_id || note.trim() !== "";

  const save = useMutation({
    mutationFn: () =>
      unwrap(
        adminApi.PATCH("/api/admin/enquiries/{enquiry_id}", {
          params: { path: { enquiry_id: e.id } },
          body: {
            ...(status !== e.status ? { status } : {}),
            ...(assignedId !== e.assigned_to_id ? { assigned_to_id: assignedId } : {}),
            ...(note.trim() ? { note: note.trim() } : {}),
          },
        }),
      ),
    onSuccess: async (updated) => {
      toast.success("Saved");
      queryClient.setQueryData(keys.item("enquiries", e.id), updated);
      await queryClient.invalidateQueries({ queryKey: ["admin", "enquiries"] });
      await queryClient.invalidateQueries({ queryKey: keys.dashboard });
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Saving failed"),
  });

  const utm = Object.entries(e.utm ?? {});

  return (
    <>
      <Link
        href="/admin/enquiries"
        className="mb-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
      >
        <ArrowLeft className="size-4" /> All enquiries
      </Link>
      <PageHeader
        title={`${e.reference} · ${e.name}`}
        description={`${e.type === "quote" ? "Quote request" : "Contact message"} received ${formatDateTime(e.created_at)}`}
        actions={<EnquiryStatusBadge status={e.status} />}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2">
                <Item label="Name">{e.name}</Item>
                <Item label="Organisation">{e.organisation}</Item>
                <Item label="Email">
                  <a
                    href={`mailto:${e.email}?subject=${encodeURIComponent(`Your enquiry ${e.reference}`)}`}
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <Mail className="size-4" /> {e.email}
                  </a>
                </Item>
                <Item label="Phone">
                  {e.phone ? (
                    <a
                      href={`tel:${e.phone.replace(/[^0-9+]/g, "")}`}
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <Phone className="size-4" /> {e.phone}
                    </a>
                  ) : null}
                </Item>
                <Item label="Location">{e.location}</Item>
                <Item label="About">{e.about}</Item>
                <Item label="Size or quantity">{e.quantity_or_scale}</Item>
                <Item label="Budget">{budgetLabel(e.budget)}</Item>
                <Item label="Sent from page">{e.source_page}</Item>
              </dl>
              <div className="mt-6">
                <p className="mb-1 text-sm font-medium text-muted-foreground">Message</p>
                <p className="rounded-md bg-muted/50 p-4 text-sm whitespace-pre-line">
                  {e.message || "No message."}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>History</CardTitle>
            </CardHeader>
            <CardContent>
              {e.notes.length === 0 ? (
                <p className="text-sm text-muted-foreground">No notes yet.</p>
              ) : (
                <ol className="space-y-4">
                  {e.notes.map((n) => (
                    <li key={n.id} className="border-l-2 pl-4">
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(n.created_at)} · {n.user_name ?? "Someone"}
                      </p>
                      {n.status_to ? (
                        <p className="text-sm">
                          Status: {n.status_from ? enquiryStatusLabel(n.status_from) : "—"} →{" "}
                          <strong>{enquiryStatusLabel(n.status_to)}</strong>
                        </p>
                      ) : null}
                      {n.note ? <p className="mt-1 text-sm whitespace-pre-line">{n.note}</p> : null}
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Technical</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <Item label="Campaign">
                  {utm.length ? utm.map(([k, v]) => `${k}=${String(v)}`).join(", ") : null}
                </Item>
                <Item label="IP address">{e.ip}</Item>
                <Item label="Browser" wide>
                  {e.user_agent}
                </Item>
              </dl>
            </CardContent>
          </Card>
        </div>

        <Card className="content-start">
          <CardHeader>
            <CardTitle>Follow-up</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-4"
              onSubmit={(ev) => {
                ev.preventDefault();
                save.mutate();
              }}
            >
              <fieldset disabled={!canWrite} className="grid gap-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="enquiry-status">Status</Label>
                  <Select value={status} onValueChange={(v) => setStatus(v as EnquiryStatus)}>
                    <SelectTrigger id="enquiry-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ENQUIRY_STATUSES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="enquiry-assignee">Assigned to</Label>
                  <Select value={assignee} onValueChange={setAssignee}>
                    <SelectTrigger id="enquiry-assignee" className="w-full">
                      <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
                      {users.data?.map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>
                          {u.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="enquiry-note">Add a note</Label>
                  <Textarea
                    id="enquiry-note"
                    rows={4}
                    value={note}
                    maxLength={5000}
                    onChange={(ev) => setNote(ev.target.value)}
                    placeholder="e.g. Called, site visit on Monday"
                  />
                </div>
              </fieldset>
              {canWrite ? (
                <Button type="submit" disabled={!changed || save.isPending}>
                  {save.isPending ? <Loader2 className="animate-spin" /> : null}
                  Save
                </Button>
              ) : (
                <p className="text-sm text-muted-foreground">
                  You can view this enquiry but not change it.
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Item({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words">
        {children || <span className="text-muted-foreground">—</span>}
      </dd>
    </div>
  );
}

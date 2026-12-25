"use client";

import Link from "next/link";
import { useState } from "react";
import {
  HiCheck,
  HiOutlineArrowLeft,
  HiOutlineCalendarDays,
  HiOutlineCheckCircle,
  HiOutlineClipboardDocument,
  HiOutlineEnvelope,
  HiOutlinePhone,
} from "react-icons/hi2";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { enquiryStatusTones } from "@/config/admin";
import { routes } from "@/config/routes";
import { adminCopy } from "@/content/en/admin";
import type {
  AdminEnquiry,
  EnquiryNote,
} from "@/features/admin-enquiries/types";
import { StatusBadge } from "@/features/admin-shared/components/status-badge";
import { showStatusToast } from "@/features/admin-shared/components/status-toast";
import { SmallTriangleIcon } from "@/features/dashboard/components/small-triangle-icon";
import type { EnquiryStatus } from "@/features/dashboard/types";
import { formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

interface EnquiryDetailViewProps {
  enquiry: AdminEnquiry;
}

const PIPELINE_STEPS: EnquiryStatus[] = [
  "new",
  "contacted",
  "site_visit",
  "quoted",
  "won",
];

const STATUS_OPTIONS: EnquiryStatus[] = [...PIPELINE_STEPS, "lost"];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function EnquiryDetailView({ enquiry }: EnquiryDetailViewProps) {
  const copy = adminCopy.enquiries.detail;
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [draftStatus, setDraftStatus] = useState<EnquiryStatus>(enquiry.status);
  const [followUpDate, setFollowUpDate] = useState(enquiry.followUpDate ?? "");
  const [savedFollowUp, setSavedFollowUp] = useState(
    enquiry.followUpDate ?? "",
  );
  const [notes, setNotes] = useState<EnquiryNote[]>(enquiry.notes);
  const [noteDraft, setNoteDraft] = useState("");

  const hasStatusChange = draftStatus !== status;

  function handleSaveStatus() {
    if (!hasStatusChange) return;
    setStatus(draftStatus);
    showStatusToast({
      title: copy.statusUpdated,
      description: adminCopy.statuses.enquiry[draftStatus] ?? draftStatus,
      icon: HiOutlineCheckCircle,
    });
  }

  function handleSaveFollowUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedFollowUp(followUpDate);
    showStatusToast({
      title: copy.followUpSaved,
      description: followUpDate ? formatShortDate(followUpDate) : undefined,
      icon: HiOutlineCalendarDays,
    });
  }

  function handleAddNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    const nextNote: EnquiryNote = {
      id: `note-local-${Date.now()}`,
      author: copy.noteAuthor,
      body: trimmed,
      createdAt: new Date().toISOString(),
    };
    setNotes((prev) => [nextNote, ...prev]);
    setNoteDraft("");
    showStatusToast({
      title: copy.noteAdded,
      icon: HiOutlineCheckCircle,
    });
  }

  async function handleCopy(value: string, successMessage: string) {
    try {
      await navigator.clipboard.writeText(value);
      showStatusToast({
        title: successMessage,
        icon: HiOutlineClipboardDocument,
      });
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  const requirements = [
    { label: copy.fields.sport, value: enquiry.sport },
    { label: copy.fields.setting, value: enquiry.setting },
    { label: copy.fields.siteSize, value: enquiry.siteSize },
    { label: copy.fields.groundToday, value: enquiry.groundToday },
    { label: copy.fields.surface, value: enquiry.surface },
    { label: copy.fields.timeline, value: enquiry.timeline },
    { label: copy.fields.location, value: enquiry.location },
    {
      label: copy.fields.source,
      value: adminCopy.enquiries.sources[enquiry.source] ?? enquiry.source,
    },
    { label: copy.fields.received, value: formatShortDate(enquiry.createdAt) },
  ];

  const sourceLabel =
    adminCopy.enquiries.sources[enquiry.source] ?? enquiry.source;

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <Link
          href={routes.admin.enquiries}
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <HiOutlineArrowLeft className="size-3.5" />
          <span>{copy.backToList}</span>
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sidebar text-sm font-bold text-sidebar-foreground shadow-sm">
              {getInitials(enquiry.contactName)}
            </span>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {enquiry.contactName}
                </h1>
                <StatusBadge
                  label={adminCopy.statuses.enquiry[status] ?? status}
                  tone={enquiryStatusTones[status] ?? "neutral"}
                  className="px-2.5 py-0.5 text-xs"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                <span className="font-jakarta font-semibold tracking-wide tabular-nums text-foreground/80">
                  {enquiry.enquiryNo}
                </span>
                {enquiry.organization ? ` · ${enquiry.organization}` : ""}
                {` · ${enquiry.location}`}
              </p>
            </div>
          </div>

          {/* Compact Status picker + Save button */}
          <div className="flex flex-wrap items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger className="group inline-flex h-10 items-center justify-between gap-2.5 rounded-full border border-border/80 bg-card px-4 text-sm font-medium text-foreground shadow-xs transition-all duration-150 hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25">
                <span className="truncate">
                  {adminCopy.statuses.enquiry[draftStatus] ?? draftStatus}
                </span>
                <SmallTriangleIcon className="group-aria-expanded:rotate-180" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-44 rounded-2xl border border-border/70 bg-popover p-1.5 shadow-lg"
              >
                {STATUS_OPTIONS.map((option) => {
                  const selected = draftStatus === option;
                  return (
                    <DropdownMenuItem
                      key={option}
                      onClick={() => setDraftStatus(option)}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium",
                        selected && "bg-primary/10 font-semibold text-primary",
                      )}
                    >
                      <span>{adminCopy.statuses.enquiry[option] ?? option}</span>
                      {selected ? <HiCheck className="size-3.5 text-primary" /> : null}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="button"
              onClick={handleSaveStatus}
              disabled={!hasStatusChange}
              className="h-10 rounded-full bg-sidebar px-5 text-sm font-semibold text-sidebar-foreground shadow-xs transition-all hover:bg-sidebar-accent disabled:opacity-40"
            >
              {copy.saveStatus}
            </Button>
          </div>
        </div>
      </div>

      {/* Main unified workspace card */}
      <Card className="overflow-hidden rounded-2xl border-border/60 bg-card py-0 shadow-xs">
        {/* 3-column body */}
        <CardContent className="grid grid-cols-1 p-0 xl:grid-cols-12">
          {/* Left column: Contact & Follow-up */}
          <div className="flex flex-col xl:col-span-3">
            {/* Contact */}
            <div className="flex flex-col gap-3.5 p-5">
              <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {copy.contactTitle}
              </p>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/25 px-3 py-2">
                  <span className="truncate text-sm font-semibold tabular-nums text-foreground">
                    {enquiry.phone}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(enquiry.phone, copy.copyPhone)}
                    title={copy.copyPhone}
                    aria-label={copy.copyPhone}
                    className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                  >
                    <HiOutlineClipboardDocument className="size-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-muted/25 px-3 py-2">
                  <span className="truncate text-xs font-medium text-foreground">
                    {enquiry.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(enquiry.email, copy.copyEmail)}
                    title={copy.copyEmail}
                    aria-label={copy.copyEmail}
                    className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                  >
                    <HiOutlineClipboardDocument className="size-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`tel:${enquiry.phone}`}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-sidebar px-3 text-xs font-semibold text-sidebar-foreground shadow-xs transition-colors hover:bg-sidebar-accent"
                >
                  <HiOutlinePhone className="size-3.5" />
                  <span>{copy.callAction}</span>
                </a>
                <a
                  href={`mailto:${enquiry.email}`}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border/80 bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted/50"
                >
                  <HiOutlineEnvelope className="size-3.5" />
                  <span>{copy.emailAction}</span>
                </a>
              </div>
            </div>

            {/* Inset horizontal divider */}
            <div className="mx-5 h-px bg-border/60" aria-hidden="true" />

            {/* Follow-up */}
            <div className="flex flex-col gap-3.5 p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {copy.followUpLabel}
                </p>
                <HiOutlineCalendarDays className="size-4 text-primary" />
              </div>

              <div className="space-y-0.5">
                <p className="text-2xl font-bold leading-tight tracking-tight tabular-nums text-foreground">
                  {savedFollowUp
                    ? formatShortDate(savedFollowUp)
                    : adminCopy.enquiries.noFollowUp}
                </p>
                <p className="text-xs text-muted-foreground">
                  {copy.followUpHint}
                </p>
              </div>

              <form onSubmit={handleSaveFollowUp} className="flex flex-col gap-2.5">
                <Input
                  type="date"
                  value={followUpDate}
                  onChange={(event) => setFollowUpDate(event.target.value)}
                  className="h-9 rounded-full"
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-full text-xs font-medium"
                >
                  {copy.saveFollowUp}
                </Button>
              </form>
            </div>
          </div>

          {/* Center column: Activity composer & unified timeline */}
          <div className="relative flex flex-col gap-5 p-5 xl:col-span-5 xl:before:absolute xl:before:inset-y-5 xl:before:left-0 xl:before:w-px xl:before:bg-border/60">
            <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {copy.activityTitle}
            </p>

            <form
              onSubmit={handleAddNote}
              className="relative overflow-hidden rounded-2xl border border-border/80 bg-muted/20 transition-colors focus-within:border-primary/50 focus-within:bg-card focus-within:ring-2 focus-within:ring-primary/15"
            >
              <textarea
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
                placeholder={copy.notePlaceholder}
                rows={4}
                className="w-full resize-none bg-transparent px-4 pb-14 pt-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <div className="flex items-center justify-end border-t border-border/40 px-3 py-2">
                <Button
                  type="submit"
                  size="sm"
                  disabled={noteDraft.trim().length === 0}
                  className="h-8 rounded-full bg-sidebar px-4 text-xs font-semibold text-sidebar-foreground hover:bg-sidebar-accent"
                >
                  {copy.addNote}
                </Button>
              </div>
            </form>

            {/* Timeline */}
            <ul className="flex flex-col pt-1">
              {notes.map((note, idx) => {
                const isLast = idx === notes.length - 1 && !enquiry.message;
                return (
                  <li
                    key={note.id}
                    className={cn(
                      "relative flex gap-3.5",
                      !isLast && "pb-5",
                    )}
                  >
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 left-[7.5px] top-5 w-px bg-border/80"
                      />
                    ) : null}
                    <span className="relative z-10 mt-0.5 size-4 shrink-0 rounded-full border-2 border-border bg-card" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs leading-5">
                        <span className="font-semibold text-foreground">
                          {note.author} {copy.noteAddedSuffix}
                        </span>
                        <span className="tabular-nums text-muted-foreground">
                          {formatShortDate(note.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {note.body}
                      </p>
                    </div>
                  </li>
                );
              })}

              {enquiry.message ? (
                <li className="relative flex gap-3.5">
                  <span className="relative z-10 mt-0.5 size-4 shrink-0 rounded-full border-2 border-primary bg-primary/20" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs leading-5">
                      <span className="font-semibold text-foreground">
                        {copy.messageLabel}
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {formatShortDate(enquiry.createdAt)} · {sourceLabel}
                      </span>
                    </div>
                    <p className="rounded-xl border border-primary/15 bg-primary/5 px-3.5 py-2.5 text-sm leading-relaxed text-foreground">
                      {enquiry.message}
                    </p>
                  </div>
                </li>
              ) : null}

              {notes.length === 0 && !enquiry.message ? (
                <li className="py-4 text-center text-sm text-muted-foreground">
                  {copy.notesEmpty}
                </li>
              ) : null}
            </ul>
          </div>

          {/* Right column: Budget, Requirements & Extras */}
          <div className="relative flex flex-col gap-5 p-5 xl:col-span-4 xl:before:absolute xl:before:inset-y-5 xl:before:left-0 xl:before:w-px xl:before:bg-border/60">
            {/* Highlighted budget box */}
            <div className="rounded-2xl border border-border/60 bg-muted/35 px-4 py-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {copy.fields.budget}
              </p>
              <p className="mt-1 text-2xl font-bold leading-tight tracking-tight tabular-nums text-foreground">
                {enquiry.budget}
              </p>
            </div>

            {/* Key-value requirements */}
            <div className="flex flex-col">
              <p className="pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {copy.specsTitle}
              </p>
              <dl className="divide-y divide-border/50">
                {requirements.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start justify-between gap-4 py-2.5 text-xs"
                  >
                    <dt className="shrink-0 text-muted-foreground">
                      {item.label}
                    </dt>
                    <dd className="text-right font-semibold text-foreground">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Requested extras */}
            {enquiry.extras.length > 0 ? (
              <div className="space-y-2 border-t border-border/60 pt-4">
                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {copy.extrasLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {enquiry.extras.map((extra) => (
                    <Badge
                      key={extra}
                      variant="secondary"
                      className="rounded-full bg-primary/8 px-3 py-1 text-[11px] font-medium text-primary"
                    >
                      {extra}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { Badge } from "@goplay/ui/components/badge";
import { cn } from "@goplay/ui/lib/utils";

import type { Schemas } from "@/lib/admin/api";

export type EnquiryStatus = Schemas["EnquiryOut"]["status"];

export const ENQUIRY_STATUSES: { value: EnquiryStatus; label: string; className: string }[] = [
  { value: "new", label: "New", className: "bg-brand-blue text-white" },
  { value: "under_review", label: "Under review", className: "bg-warning text-warning-foreground" },
  { value: "contacted", label: "Contacted", className: "bg-brand-yellow text-ink" },
  { value: "in_progress", label: "In progress", className: "bg-accent text-accent-foreground" },
  { value: "converted", label: "Converted", className: "bg-success text-success-foreground" },
  { value: "closed", label: "Closed", className: "bg-muted text-muted-foreground" },
  { value: "unqualified", label: "Unqualified", className: "bg-muted text-muted-foreground" },
];

export function enquiryStatusLabel(status: string) {
  return ENQUIRY_STATUSES.find((s) => s.value === status)?.label ?? status;
}

export function EnquiryStatusBadge({ status }: { status: string }) {
  const style = ENQUIRY_STATUSES.find((s) => s.value === status);
  return <Badge className={cn(style?.className ?? "bg-muted")}>{style?.label ?? status}</Badge>;
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

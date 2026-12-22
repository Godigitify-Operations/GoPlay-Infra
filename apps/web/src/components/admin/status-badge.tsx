import { Badge } from "@goplay/ui/components/badge";
import { cn } from "@goplay/ui/lib/utils";

const STYLES: Record<string, string> = {
  published: "bg-success text-success-foreground",
  draft: "bg-warning text-warning-foreground",
  archived: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge className={cn("capitalize", STYLES[status] ?? "bg-muted")}>{status}</Badge>;
}

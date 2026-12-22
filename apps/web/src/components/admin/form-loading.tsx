import { Skeleton } from "@goplay/ui/components/skeleton";

export function FormLoading({ error }: { error?: Error | null }) {
  if (error) {
    return <p className="text-destructive">{error.message || "Couldn't load this item."}</p>;
  }
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-64" />
      <Skeleton className="h-40" />
    </div>
  );
}

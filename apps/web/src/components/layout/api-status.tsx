import { cn } from "@goplay/ui/lib/utils";

import { api } from "@/lib/api";

/** Scaffold check that SSR can reach FastAPI. Removed when the real Home lands. */
export async function ApiStatus() {
  const { data, error } = await api
    .GET("/api/health")
    .catch(() => ({ data: undefined, error: true }));
  const ok = !error && data?.status === "ok";

  return (
    <p
      className={cn(
        "rounded-full px-3 py-1 text-sm font-medium",
        ok ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground",
      )}
    >
      {ok ? `API ok · v${data.version} · ${data.environment}` : "API unreachable"}
    </p>
  );
}

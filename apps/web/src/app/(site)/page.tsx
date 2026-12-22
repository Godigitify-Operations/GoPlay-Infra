import { Suspense } from "react";

import { ApiStatus } from "@/components/layout/api-status";

// Step 1 scaffold page. The real Home (hero, trust strip, products, services ...)
// is built in step 4.
// TODO(content): replace with the Home page from the information architecture.
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-paper p-8">
      <p className="text-3xl font-bold tracking-tight">
        <span className="text-brand-red">go</span>
        <span className="text-brand-green">PLAY</span>{" "}
        <span className="text-xl text-ink">INFRA</span>
      </p>
      <p className="text-muted-foreground">Website scaffold · step 1</p>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Checking API…</p>}>
        <ApiStatus />
      </Suspense>
    </main>
  );
}

"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";

import { Container } from "@/components/layout/section";

export default function SiteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container className="flex flex-1 flex-col items-center justify-center py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Something went wrong</h1>
      <p className="mt-4 max-w-md text-slate-brand">
        This page couldn&apos;t load just now. Please try again in a moment.
      </p>
      <div className="mt-8 flex gap-3">
        <Button size="lg" onClick={reset}>
          Try again
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Home</Link>
        </Button>
      </div>
    </Container>
  );
}

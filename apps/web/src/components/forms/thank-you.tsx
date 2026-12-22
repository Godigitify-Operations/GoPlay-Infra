import { Button } from "@goplay/ui/components/button";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Container } from "@/components/site/section";

async function Reference({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { ref } = await searchParams;
  const reference = typeof ref === "string" && /^GP-ENQ-\d{1,10}$/.test(ref) ? ref : null;
  if (!reference) return null;
  return (
    <p className="mt-4 text-slate-brand">
      Your reference number is <span className="font-mono font-semibold text-ink">{reference}</span>
      . Please quote it if you contact us about this enquiry.
    </p>
  );
}

export function ThankYou({
  title,
  text,
  searchParams,
}: {
  title: string;
  text: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Container className="flex flex-1 flex-col items-center justify-center py-20 text-center">
      <CheckCircle2 className="size-14 text-brand-green" aria-hidden />
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-xl text-lg text-slate-brand">{text}</p>
      <Suspense fallback={null}>
        <Reference searchParams={searchParams} />
      </Suspense>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild size="lg">
          <Link href="/projects">See our projects</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </Container>
  );
}

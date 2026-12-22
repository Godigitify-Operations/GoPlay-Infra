import { Button } from "@goplay/ui/components/button";
import Link from "next/link";

import { Container } from "@/components/site/section";
import { SITE } from "@/lib/site";

export function CtaBand({
  title = "Planning a playground or sports facility?",
  text = "Tell us about your site. We will share a design and quote.",
  href = "/quote",
}: {
  title?: string;
  text?: string;
  href?: string;
}) {
  return (
    <section className="py-16">
      <Container>
        <div className="flex flex-col gap-6 rounded-3xl bg-brand-yellow p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
            <p className="mt-2 text-ink/80">{text}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-ink text-white hover:bg-ink/90">
              <Link href={href}>Get a quote</Link>
            </Button>
            {SITE.phoneHref && (
              <Button asChild size="lg" variant="outline" className="border-ink bg-transparent">
                <a href={SITE.phoneHref}>Call {SITE.phone}</a>
              </Button>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

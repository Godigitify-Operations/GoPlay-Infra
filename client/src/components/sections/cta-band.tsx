import { ButtonLink } from "@/components/sections/button-link";
import { routes } from "@/config/routes";
import { ctaCopy } from "@/content/en/pages";

export function CtaBand() {
  return (
    <section className="bg-brand-yellow px-5 py-12">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">
            {ctaCopy.title}
          </h2>
          <p className="text-lg">{ctaCopy.text}</p>
        </div>
        <ButtonLink href={routes.public.quote}>{ctaCopy.button}</ButtonLink>
      </div>
    </section>
  );
}

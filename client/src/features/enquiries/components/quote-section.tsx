import { Suspense } from "react";

import { FormField } from "@/components/sections/form-field";
import { Section } from "@/components/sections/section";
import { Button } from "@/components/ui/button";
import { enquiryCopy as copy } from "@/content/en/enquiries";

import { QuotePrefillFields } from "./quote-prefill-fields";

// Design only. The button gets a Server Action when the enquiry API is ready.
export function QuoteSection({ full }: { full?: boolean }) {
  return (
    <Section
      id="quote"
      muted
      title={full ? copy.quoteTitle : copy.title}
      text={full ? copy.quoteText : copy.text}
      className="max-w-3xl"
    >
      <form className="flex flex-col gap-5 rounded-xl border bg-card p-5 md:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label={copy.name} name="name" autoComplete="name" />
          <FormField label={copy.phone} name="phone" type="tel" autoComplete="tel" />
          <FormField label={copy.email} name="email" type="email" autoComplete="email" optional />
          <FormField label={copy.city} name="city" autoComplete="postal-code" />
          <FormField label={copy.need} name="need" options={copy.needOptions} />
          <FormField label={copy.size} name="size" optional />
          {full && (
            <>
              <FormField label={copy.setting} name="setting" options={copy.settingOptions} />
              <FormField label={copy.ground} name="ground" options={copy.groundOptions} />
              <FormField label={copy.budget} name="budget" optional />
              <FormField label={copy.timeline} name="timeline" options={copy.timelineOptions} />
            </>
          )}
        </div>
        <Suspense
          fallback={<FormField label={copy.message} name="message" type="textarea" optional />}
        >
          <QuotePrefillFields />
        </Suspense>
        <Button type="button" className="h-11 self-start px-5 text-base">
          {copy.submit}
        </Button>
      </form>
    </Section>
  );
}

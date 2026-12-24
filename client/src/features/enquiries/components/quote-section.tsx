import { FormField } from "@/components/sections/form-field";
import { Section } from "@/components/sections/section";
import { Button } from "@/components/ui/button";
import { enquiryCopy as copy } from "@/content/en/enquiries";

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
          <FormField label={copy.name} autoComplete="name" />
          <FormField label={copy.phone} type="tel" autoComplete="tel" />
          <FormField label={copy.email} type="email" autoComplete="email" optional />
          <FormField label={copy.city} autoComplete="postal-code" />
          <FormField label={copy.need} options={copy.needOptions} />
          <FormField label={copy.size} optional />
          {full && (
            <>
              <FormField label={copy.setting} options={copy.settingOptions} />
              <FormField label={copy.ground} options={copy.groundOptions} />
              <FormField label={copy.budget} optional />
              <FormField label={copy.timeline} options={copy.timelineOptions} />
            </>
          )}
        </div>
        <FormField label={copy.message} type="textarea" optional />
        <Button type="button" className="h-11 self-start px-5 text-base">
          {copy.submit}
        </Button>
      </form>
    </Section>
  );
}

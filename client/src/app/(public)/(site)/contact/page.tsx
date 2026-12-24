import type { Metadata } from "next";

import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { contactCopy, pageTitles } from "@/content/en/pages";
import { getContactDetails } from "@/features/content/queries";
import { QuoteSection } from "@/features/enquiries/components/quote-section";

export const metadata: Metadata = { title: pageTitles.contact };

export default async function ContactPage() {
  const contact = await getContactDetails();
  const details = [
    { label: contactCopy.phone, value: contact.phone },
    { label: contactCopy.email, value: contact.email },
    { label: contactCopy.office, value: contact.address },
    { label: contactCopy.hours, value: contact.hours },
  ];

  return (
    <>
      <PageHero title={pageTitles.contact} text={contactCopy.text} />
      <Section>
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {details.map((detail) => (
            <div key={detail.label}>
              <dt className="text-muted-foreground">{detail.label}</dt>
              <dd className="text-lg font-semibold break-words">{detail.value}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <QuoteSection />
    </>
  );
}

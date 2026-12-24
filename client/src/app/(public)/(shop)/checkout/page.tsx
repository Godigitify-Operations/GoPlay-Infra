import type { Metadata } from "next";

import { FormField } from "@/components/sections/form-field";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/sections/section";
import { Button } from "@/components/ui/button";
import { pageTitles } from "@/content/en/pages";
import { shopCopy as copy } from "@/content/en/shop";

export const metadata: Metadata = { title: pageTitles.checkout };

export default function CheckoutPage() {
  return (
    <>
      <PageHero title={pageTitles.checkout} />
      <Section>
        <form className="grid items-start gap-8 lg:grid-cols-3">
          <div className="flex flex-col gap-5 lg:col-span-2">
            <h2 className="text-2xl font-semibold">{copy.address}</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label={copy.fullName} autoComplete="name" />
              <FormField label={copy.phone} type="tel" autoComplete="tel" />
              <FormField label={copy.addressLine} autoComplete="street-address" />
              <FormField label={copy.city} autoComplete="address-level2" />
              <FormField label={copy.pincode} autoComplete="postal-code" />
            </div>
          </div>
          <div className="flex flex-col gap-4 rounded-xl border bg-muted p-6">
            <h2 className="text-2xl font-semibold">{copy.summary}</h2>
            <p className="text-muted-foreground">{copy.summaryEmpty}</p>
            <Button type="button" disabled className="h-11 text-base">
              {copy.pay}
            </Button>
          </div>
        </form>
      </Section>
    </>
  );
}

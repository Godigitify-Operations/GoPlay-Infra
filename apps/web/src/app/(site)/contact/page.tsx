import { Mail, MapPin, Phone, Clock } from "lucide-react";
import type { Metadata } from "next";

import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Talk to GoPlay Infra about playgrounds, sports surfaces, courts and open gyms.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const details = [
    { icon: Phone, label: "Phone", value: SITE.phone, href: SITE.phoneHref },
    { icon: Mail, label: "Email", value: SITE.email, href: SITE.emailHref },
    { icon: MapPin, label: "Office", value: SITE.address, href: null },
    { icon: Clock, label: "Hours", value: SITE.hours, href: null },
  ];
  return (
    <>
      <PageHero
        crumbs={[{ label: "Contact" }]}
        eyebrow="Contact us"
        title="Talk to our team"
        intro="Questions, partnerships or support: send us a message. For a project price, use the quote form."
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-2xl border border-line p-6 sm:p-8">
            <EnquiryForm type="contact" sourcePage="/contact" />
          </div>
          <aside className="space-y-6">
            {details.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{label}</p>
                  {href ? (
                    <a href={href} className="text-slate-brand hover:text-brand-blue">
                      {value}
                    </a>
                  ) : (
                    <p className="text-slate-brand">{value}</p>
                  )}
                </div>
              </div>
            ))}
            {/* TODO(content): map embed once the office address is confirmed. */}
          </aside>
        </div>
      </Section>
    </>
  );
}

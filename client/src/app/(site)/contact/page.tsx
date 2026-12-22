import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageHero } from "@/components/sections/page-hero";
import { Section } from "@/components/layout/section";
import { getSite } from "@/lib/api/public";
import { contactLinks, mapEmbed } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Talk to GoPlay Infra about playgrounds, sports surfaces, courts and open gyms.",
  alternates: { canonical: "/contact" },
};

/** Contact details from Admin > Settings; anything not filled in shows a TODO. */
async function ContactDetails() {
  const site = await getSite().catch(() => null);
  const { phone, email, whatsapp } = contactLinks(site);
  const details = [
    { icon: Phone, label: "Phone", link: phone, text: "TODO(content): phone number" },
    { icon: MessageCircle, label: "WhatsApp", link: whatsapp, text: null },
    { icon: Mail, label: "Email", link: email, text: "TODO(content): email address" },
    { icon: MapPin, label: "Office", link: null, text: site?.address ?? "TODO(content): address" },
    { icon: Clock, label: "Hours", link: null, text: site?.hours ?? "TODO(content): hours" },
  ].filter((d) => d.link || d.text);
  const map = mapEmbed(site?.map_url);
  return (
    <>
      {details.map(({ icon: Icon, label, link, text }) => (
        <div key={label} className="flex gap-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
            <Icon className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">{label}</p>
            {link ? (
              <a
                href={link.href}
                className="text-slate-brand hover:text-brand-blue"
                {...(link.href.startsWith("https:") ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {link.text}
              </a>
            ) : (
              <p className="whitespace-pre-line text-slate-brand">{text}</p>
            )}
          </div>
        </div>
      ))}
      {site?.response_time && (
        <p className="rounded-xl bg-paper p-4 text-sm text-slate-brand">
          We usually reply within {site.response_time}.
        </p>
      )}
      {map && (
        <iframe
          src={map}
          title="GoPlay Infra office on Google Maps"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="aspect-[4/3] w-full rounded-2xl border border-line"
        />
      )}
    </>
  );
}

export default function ContactPage() {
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
            <Suspense fallback={null}>
              <ContactDetails />
            </Suspense>
          </aside>
        </div>
      </Section>
    </>
  );
}

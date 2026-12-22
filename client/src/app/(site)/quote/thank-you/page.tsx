import type { Metadata } from "next";

import { ThankYou } from "@/components/forms/thank-you";

export const metadata: Metadata = { title: "Quote request received", robots: { index: false } };

export default function QuoteThankYou({ searchParams }: PageProps<"/quote/thank-you">) {
  return (
    <ThankYou
      title="Thank you, we have your quote request"
      text="We have emailed you a copy. Our team will call you to understand your site and share a design and quote." // TODO(content): confirm next steps and timing.
      searchParams={searchParams}
    />
  );
}

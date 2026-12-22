import type { Metadata } from "next";

import { ThankYou } from "@/components/forms/thank-you";

export const metadata: Metadata = { title: "Message sent", robots: { index: false } };

export default function ContactThankYou({ searchParams }: PageProps<"/contact/thank-you">) {
  return (
    <ThankYou
      title="Thank you, your message is on its way"
      text="We have emailed you a copy. Our team will reply within one working day." // TODO(content): confirm response time.
      searchParams={searchParams}
    />
  );
}

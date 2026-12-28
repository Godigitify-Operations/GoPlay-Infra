import type { Metadata } from "next";

import { ContactPageView } from "@/components/contact/contact-page-view";
import { pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.contact };

export default function ContactPage() {
  return <ContactPageView />;
}

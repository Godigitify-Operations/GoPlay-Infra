import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { QuoteRedirect } from "@/components/contact/quote-redirect";
import { pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.quote };

export default function QuotePage() {
  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center bg-[#F5F7FA] px-5 py-20 text-center">
      <Suspense fallback={null}>
        <QuoteRedirect />
      </Suspense>
      <p className="text-[15px] text-[#4A5B73]">
        Opening our unified quote &amp; contact form…
      </p>
      <Link
        href="/contact#message"
        className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-[#FFCC0D] px-6 text-[14.5px] font-bold text-[#142438]"
      >
        Open form
      </Link>
    </section>
  );
}

import { ChevronDown } from "lucide-react";

import type { FaqData } from "@/lib/public-api";

/** Questions as native disclosure widgets: keyboard and screen-reader friendly, no JS. */
export function FaqList({ faqs }: { faqs: FaqData[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {faqs.map((faq, i) => (
        <details key={i} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-ink">
            {faq.question}
            <ChevronDown
              className="mt-0.5 size-5 shrink-0 text-slate-brand transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <p className="mt-3 whitespace-pre-line text-slate-brand">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}

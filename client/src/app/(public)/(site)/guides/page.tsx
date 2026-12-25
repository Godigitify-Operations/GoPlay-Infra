import type { Metadata } from "next";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { fieldNotesData, fieldNotesMeta } from "@/content/home";

export const metadata: Metadata = {
  title: "Field notes & buyer guides",
  description: fieldNotesMeta.sub,
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  const published = fieldNotesData.filter((g) => g.published);

  return (
    <section className="mx-auto max-w-[1200px] px-5 py-14 md:px-8 lg:py-20">
      <p className="text-[12.5px] font-semibold tracking-[0.14em] text-[#E6222E] uppercase">
        Field notes
      </p>
      <h1 className="mt-2 text-[36px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142438] md:text-[48px]">
        Know before you build.
      </h1>
      <p className="mt-3 max-w-2xl text-[17px] text-[#4A5B73]">
        {fieldNotesMeta.sub}
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {published.map((guide) => (
          <Link
            key={guide.slug}
            href={`/guides/${guide.slug}`}
            className="group flex flex-col overflow-hidden rounded-[20px] border border-[#E3E9EF] bg-white transition-transform hover:-translate-y-1"
          >
            <div className="h-44 overflow-hidden bg-[#E6EDF5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={guide.cover}
                alt={guide.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="text-[11px] font-bold tracking-[0.1em] text-[#0033B8] uppercase">
                {guide.categoryLabel} · {guide.minutes} min read
              </p>
              <h2 className="mt-1.5 text-[18px] leading-[1.3] font-bold text-[#142438] group-hover:text-[#0033B8]">
                {guide.title}
              </h2>
              <p className="mt-2 text-[14px] leading-[1.55] text-[#4A5B73]">
                {guide.excerpt}
              </p>
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[13.5px] font-semibold text-[#0033B8]">
                <span>Read guide</span>
                <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

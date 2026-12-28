"use client";

import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { contactExploreLinks } from "@/content/contact";

export function ContactExplore() {
  return (
    <section
      data-section="06"
      data-name="Just looking around"
      data-theme="light"
      className="border-t border-[#E6ECF2] bg-white py-9 md:py-11"
    >
      <div className="mx-auto flex max-w-[1328px] flex-col gap-4 px-5 md:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-14">
        <h2
          data-ct-explore-head
          className="text-[19px] font-extrabold tracking-[-0.02em] text-[#142438] sm:text-[21px]"
        >
          Just looking around?
        </h2>

        <div className="flex flex-wrap gap-2.5">
          {contactExploreLinks.map((item) => (
            <Link
              key={item.label}
              data-ct-explore-chip
              href={item.href}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E1E7EC] bg-white px-4 text-[13.5px] font-semibold text-[#142438] shadow-[0_2px_6px_rgba(11,22,38,0.03)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#142438]/30 hover:shadow-[0_8px_16px_rgba(11,22,38,0.07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
            >
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.dot }}
              />
              <span>{item.label}</span>
              <LuArrowRight aria-hidden className="size-3.5 opacity-60" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

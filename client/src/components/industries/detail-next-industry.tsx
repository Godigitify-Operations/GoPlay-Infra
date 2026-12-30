import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { RevealSection } from "@/components/motion/reveal-section";
import { routes } from "@/config/routes";
import type { IndustryNavItem } from "@/lib/api/industries";

import { IndustryLabel } from "./industry-icon";

type DetailNextIndustryProps = {
  nextIndustry: IndustryNavItem | null;
  others: readonly IndustryNavItem[];
};

export function DetailNextIndustry({
  nextIndustry,
  others,
}: DetailNextIndustryProps) {
  if (!nextIndustry) return null;

  return (
    <RevealSection
      aria-labelledby="ind-detail-next-heading"
      className="bg-white py-14 md:py-18 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <Link
          href={routes.public.industry(nextIndustry.slug)}
          data-reveal="image"
          className="group relative flex min-h-[340px] w-full flex-col justify-between overflow-hidden rounded-2xl bg-goplay-ink p-7 text-white sm:min-h-[420px] sm:p-10 lg:min-h-[480px] lg:rounded-3xl lg:p-12 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-goplay-blue focus-visible:ring-offset-4"
        >
          <Image
            src={nextIndustry.cardImage}
            alt={nextIndustry.cardImageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 1328px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1626]/82 via-[#0B1626]/35 to-[#0B1626]/35"
          />

          <div className="relative z-10">
            <IndustryLabel tone="light">NEXT INDUSTRY</IndustryLabel>
          </div>

          <div className="relative z-10 flex items-end justify-between gap-6">
            <div>
              <h2
                id="ind-detail-next-heading"
                className="text-[32px] leading-[1.04] font-semibold tracking-[-0.03em] text-white sm:text-[42px] lg:text-[52px]"
              >
                {nextIndustry.name}
              </h2>
              <p className="mt-3 max-w-[500px] text-[15px] text-white/85 sm:text-[17px]">
                {nextIndustry.line}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-goplay-ink transition-transform duration-200 group-hover:translate-x-1 sm:size-16"
            >
              <LuArrowRight className="size-6" />
            </span>
          </div>
        </Link>

        {others.length > 0 && (
          <div className="mt-10 border-t border-[#E6ECF2] pt-8">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase">
              WE ALSO BUILD FOR
            </p>
            <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((ind) => (
                <li key={ind.slug}>
                  <Link
                    href={routes.public.industry(ind.slug)}
                    className="group flex items-center justify-between gap-3 rounded-[14px] border border-[#E6ECF2] px-4 py-3.5 text-[15px] font-semibold text-goplay-ink transition-colors hover:border-goplay-blue hover:text-goplay-blue"
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: ind.color }}
                      />
                      <span className="truncate">{ind.name}</span>
                    </span>
                    <LuArrowRight
                      aria-hidden
                      className="size-4 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-goplay-blue"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </RevealSection>
  );
}

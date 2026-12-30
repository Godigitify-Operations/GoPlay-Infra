import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { IndustryLabel } from "@/components/industries/industry-icon";
import { RevealSection } from "@/components/motion/reveal-section";
import { StockPhotoTag } from "@/components/shared/stock-photo-tag";
import { routes } from "@/config/routes";
import type { ProjectNeighbour } from "@/lib/api/projects";

type NextProjectProps = {
  next: ProjectNeighbour | null;
  similar: readonly ProjectNeighbour[];
  index: number;
  total: number;
};

export function NextProject({ next, similar, index, total }: NextProjectProps) {
  if (!next) return null;

  const nextNo = String((index % total) + 1).padStart(2, "0");
  const totalLabel = String(total).padStart(2, "0");

  return (
    <RevealSection
      aria-labelledby="prj-next-heading"
      className="bg-white py-12 md:py-16 lg:py-18"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <Link
          href={routes.public.project(next.slug)}
          data-reveal="image"
          className="group relative flex min-h-[260px] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-goplay-ink p-7 text-white sm:min-h-[300px] sm:p-9 lg:min-h-[340px] lg:rounded-[28px] lg:p-11 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-goplay-blue focus-visible:ring-offset-4"
        >
          <Image
            src={next.cover}
            alt={next.coverAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 1328px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <StockPhotoTag src={next.cover} className="top-3 bottom-auto" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1626]/86 via-[#0B1626]/52 to-[#0B1626]/24"
          />

          <div className="relative z-10">
            <IndustryLabel tone="light">{`NEXT PROJECT · ${nextNo} / ${totalLabel}`}</IndustryLabel>
          </div>

          <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h2
                id="prj-next-heading"
                className="text-[32px] leading-[1.06] font-semibold tracking-[-0.03em] text-white sm:text-[44px] lg:text-[54px]"
              >
                {next.name}
              </h2>
              <p className="mt-2.5 text-[14.5px] font-medium text-white/85">
                {`${next.city} · ${next.industry.short} · ${next.handedOver}`}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-goplay-ink transition-transform duration-200 group-hover:-rotate-45 lg:size-20"
            >
              <LuArrowRight className="size-6 lg:size-7" />
            </span>
          </div>
        </Link>

        {similar.length > 0 && (
          <div className="mt-10 border-t border-[#DCE2E8] pt-7">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase">
              SIMILAR GROUNDS
            </p>
            <ul className="mt-5 grid grid-cols-1 divide-y divide-[#E6ECF2] sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0 lg:grid-cols-4">
              {similar.map((item) => (
                <li
                  key={item.slug}
                  className="border-b border-[#E6ECF2] sm:py-0"
                >
                  <Link
                    href={routes.public.project(item.slug)}
                    className="group flex items-center justify-between gap-3 py-4 text-[15px] font-semibold text-goplay-ink transition-colors hover:text-goplay-blue"
                  >
                    <span className="truncate">{item.name}</span>
                    <LuArrowRight
                      aria-hidden
                      className="size-4 shrink-0 text-goplay-blue transition-transform group-hover:translate-x-0.5"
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

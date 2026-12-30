import Link from "next/link";
import { LuArrowRight, LuCheck } from "react-icons/lu";

import { RevealSection } from "@/components/motion/reveal-section";
import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import { routes } from "@/config/routes";
import type { IndustryPackage } from "@/lib/api/industries";
import { cn } from "@/lib/utils";

import { IndustryLabel } from "./industry-icon";

type DetailPackagesProps = {
  industrySlug: string;
  packages: readonly IndustryPackage[];
};

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function DetailPackages({
  industrySlug,
  packages,
}: DetailPackagesProps) {
  if (packages.length === 0) return null;

  return (
    <RevealSection
      aria-labelledby="ind-detail-packages-heading"
      className="flex items-center bg-white py-16 md:py-20 lg:min-h-[78svh] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1328px] px-5 md:px-10 lg:px-14">
        <IndustryLabel>PACKAGES</IndustryLabel>

        <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2
            id="ind-detail-packages-heading"
            data-reveal="heading"
            className="text-[32px] leading-[1.06] font-semibold tracking-[-0.035em] text-goplay-ink sm:text-[42px] lg:text-[48px]"
          >
            Start small.
            <br />
            Grow later.
          </h2>
          <p
            data-reveal="text"
            className="max-w-[380px] text-[15px] leading-[1.58] text-[#5E6E82]"
          >
            Every package is fitted to your site after the visit. A starting
            price is shown when confirmed; otherwise it says Custom quote.
          </p>
        </div>

        {/* Desktop 3-col grid with raised dark suggested card; mobile horizontal swipe */}
        <div
          className={cn(
            "mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] lg:mt-16 lg:grid lg:items-stretch lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden",
            packages.length === 2
              ? "lg:grid-cols-2"
              : packages.length >= 3
                ? "lg:grid-cols-3"
                : "lg:grid-cols-1",
          )}
        >
          {packages.slice(0, 3).map((pkg, idx) => {
            const suggested = Boolean(pkg.isSuggested);
            const priceText =
              pkg.priceFromPaise === null
                ? "Custom quote"
                : inr.format(Math.round(pkg.priceFromPaise / 100));

            return (
              <div
                key={pkg.id}
                data-reveal="card"
                className={cn(
                  "flex w-[290px] shrink-0 snap-start flex-col rounded-[24px] border p-7 sm:w-[330px] lg:w-auto lg:p-8",
                  suggested
                    ? "border-goplay-ink border-t-[3px] border-t-goplay-yellow bg-goplay-ink text-white shadow-[0_28px_60px_-24px_rgba(20,36,56,0.45)] lg:-translate-y-6"
                    : "border-[#DCE2E8] bg-white text-goplay-ink",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={cn(
                      "text-[12px] font-bold tracking-[0.08em] tabular-nums",
                      suggested ? "text-white/60" : "text-[#94A3B8]",
                    )}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  {suggested && (
                    <span className="text-[11px] font-extrabold tracking-[0.14em] text-goplay-yellow uppercase">
                      WE SUGGEST
                    </span>
                  )}
                </div>

                <h3
                  className={cn(
                    "mt-5 text-[34px] leading-none font-semibold tracking-[-0.03em] lg:text-[40px]",
                    suggested ? "text-white" : "text-goplay-ink",
                  )}
                >
                  {pkg.name}
                </h3>
                <p
                  className={cn(
                    "mt-2 text-[14px]",
                    suggested ? "text-white/75" : "text-[#5E6E82]",
                  )}
                >
                  {pkg.subtitle}
                </p>

                <div
                  className={cn(
                    "mt-6 border-y py-4",
                    suggested ? "border-white/15" : "border-[#E6ECF2]",
                  )}
                >
                  <p
                    className={cn(
                      "text-[11.5px] font-semibold",
                      suggested ? "text-white/65" : "text-[#64748B]",
                    )}
                  >
                    Starting at
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 text-[24px] font-bold tracking-[-0.02em]",
                      suggested ? "text-white" : "text-goplay-ink",
                    )}
                  >
                    {priceText}
                    {pkg.priceFromPaise === null && (
                      <DevTodoChip label="TODO price" />
                    )}
                  </p>
                </div>

                <ul className="mt-6 flex-1 divide-y divide-current/10">
                  {pkg.items.map((item) => (
                    <li
                      key={item}
                      className={cn(
                        "flex items-start gap-2.5 py-2.5 text-[14.5px] leading-[1.45]",
                        suggested ? "text-white/90" : "text-goplay-ink",
                      )}
                    >
                      <LuCheck
                        aria-hidden
                        className={cn(
                          "mt-0.5 size-4 shrink-0",
                          suggested ? "text-goplay-yellow" : "text-goplay-blue",
                        )}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`${routes.public.quote}?for=${encodeURIComponent(industrySlug)}&package=${encodeURIComponent(pkg.name)}`}
                  className={cn(
                    "group mt-8 inline-flex h-[54px] items-center justify-center gap-3 rounded-full px-6 text-[14.5px] font-bold transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-goplay-blue focus-visible:ring-offset-2",
                    suggested
                      ? "bg-goplay-yellow text-goplay-ink"
                      : "border-[1.5px] border-goplay-ink bg-white text-goplay-ink hover:bg-goplay-ink hover:text-white",
                  )}
                >
                  <span>{`Ask about ${pkg.name}`}</span>
                  {suggested && (
                    <span className="flex size-8 items-center justify-center rounded-full bg-goplay-ink text-white transition-transform duration-200 group-hover:-rotate-45">
                      <LuArrowRight aria-hidden className="size-4" />
                    </span>
                  )}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </RevealSection>
  );
}

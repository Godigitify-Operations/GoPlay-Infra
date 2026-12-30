"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { LuArrowRight } from "react-icons/lu";

import { routes } from "@/config/routes";
import { siteContact } from "@/config/site";
import type { IndustryNavItem } from "@/lib/api/industries";
import { cn } from "@/lib/utils";

import { CtaShell } from "./cta-shell";

type IndustriesCtaProps = {
  industries: readonly IndustryNavItem[];
  preselectSlug?: string | null;
  hideSeePage?: boolean;
};

export function IndustriesCta({
  industries,
  preselectSlug,
  hideSeePage = false,
}: IndustriesCtaProps) {
  const initialSlug =
    (preselectSlug && industries.some((i) => i.slug === preselectSlug)
      ? preselectSlug
      : industries[0]?.slug) ?? "";

  const [selectedSlug, setSelectedSlug] = useState(initialSlug);

  if (industries.length === 0) return null;

  const activeIdx = Math.max(
    0,
    industries.findIndex((i) => i.slug === selectedSlug),
  );
  const active = industries[activeIdx] ?? industries[0];
  const total = String(industries.length).padStart(2, "0");
  const num = String(activeIdx + 1).padStart(2, "0");

  const hasRealBrochure =
    Boolean(active.brochureUrl) && !active.brochureUrl?.startsWith("#");

  const waDigits = siteContact.whatsapp.replace(/\D/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hi GoPlay, I want a quote for ${active.name}.`,
      )}`
    : null;

  return (
    <CtaShell
      id="industries-cta"
      tintClass="bg-[#EEF3FD]"
      accentColor="#0033B8"
      eyebrow="FREE SITE VISIT"
      headingLine1="Tell us who it's for."
      headingLine2="We'll plan the ground."
      line="Pick your kind of place. We show what people like you usually build, then visit your site for free."
      note="Price comes after a free site visit, because the base is different on every site."
      pickers={
        <div>
          <p className="text-[12px] font-bold text-[#4A5B73]">
            I&apos;m building for
          </p>
          <div
            role="group"
            aria-label="Choose industry"
            className="mt-2.5 flex flex-wrap gap-2"
          >
            {industries.map((ind) => {
              const selected = ind.slug === active.slug;
              return (
                <button
                  key={ind.slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedSlug(ind.slug)}
                  className={cn(
                    "inline-flex h-[44px] cursor-pointer items-center gap-2 rounded-full border-[1.5px] py-1 pr-4 pl-1.5 text-[13.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-goplay-blue",
                    selected
                      ? "border-goplay-ink bg-goplay-ink text-white"
                      : "border-[#D6DFEB] bg-white text-goplay-ink hover:border-goplay-ink/40",
                  )}
                >
                  <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-[#E6ECF2]">
                    <Image
                      src={ind.cardImage}
                      alt=""
                      fill
                      sizes="28px"
                      className="object-cover"
                    />
                  </span>
                  <span>{ind.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>
      }
      actions={
        <>
          <Link
            href={`${routes.public.quote}?for=${encodeURIComponent(active.slug)}`}
            className="group inline-flex h-[54px] items-center gap-3 rounded-full bg-goplay-ink py-1 pr-1.5 pl-6 text-[14.5px] font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-goplay-blue"
          >
            <span>{`Get a quote for ${active.shortName.toLowerCase()}`}</span>
            <span className="flex size-10 items-center justify-center rounded-full bg-goplay-yellow text-goplay-ink transition-transform duration-200 group-hover:-rotate-45">
              <LuArrowRight aria-hidden className="size-4" />
            </span>
          </Link>

          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-[54px] items-center gap-2 rounded-full border-[1.5px] border-[#D6DFEB] bg-white px-5 text-[14.5px] font-bold text-goplay-green transition-colors hover:border-goplay-green"
            >
              <FaWhatsapp aria-hidden className="size-4.5" />
              <span>WhatsApp us</span>
            </a>
          )}
        </>
      }
      extraLink={
        hasRealBrochure && active.brochureUrl ? (
          <a
            href={active.brochureUrl}
            target="_blank"
            rel="noopener noreferrer"
            download={active.brochureName ?? undefined}
            className="inline-block text-[14px] font-semibold text-goplay-ink underline underline-offset-4 hover:text-goplay-blue"
          >
            {`Download the ${active.shortName.toLowerCase()} brochure (PDF)`}
          </a>
        ) : null
      }
      preview={
        <div className="relative min-h-[360px] w-full overflow-hidden rounded-[24px] bg-goplay-ink sm:min-h-[420px] lg:min-h-[480px] lg:rounded-[28px]">
          {industries.map((ind, idx) => (
            <Image
              key={ind.slug}
              src={ind.cardImage}
              alt={ind.cardImageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={cn(
                "object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none",
                idx === activeIdx ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1626]/70 via-[#0B1626]/10 to-[#0B1626]/35"
          />

          <span className="absolute top-4 left-4 inline-flex h-7 items-center rounded-full bg-white/18 px-3 text-[11.5px] font-bold tracking-[0.08em] text-white tabular-nums backdrop-blur-md">
            {num} / {total}
          </span>

          {/* Glass info card */}
          <div className="absolute right-4 bottom-4 left-4 rounded-[20px] bg-white/94 p-5 text-goplay-ink shadow-[0_18px_44px_-20px_rgba(11,22,38,0.45)] backdrop-blur-md sm:right-5 sm:bottom-5 sm:left-5">
            <p className="text-[10.5px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase">
              {`${active.name.toUpperCase()} USUALLY BUILD`}
            </p>

            {active.builds && active.builds.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {active.builds.map((b) => (
                  <span
                    key={b}
                    className="rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-semibold text-goplay-ink"
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#E6ECF2] pt-3 text-[12.5px]">
              <span className="truncate text-[#64748B]">
                {active.packageNames && active.packageNames.length > 0
                  ? `Packages: ${active.packageNames.join(" · ")}`
                  : "Custom plan fitted after site visit"}
              </span>
              {!hideSeePage && (
                <Link
                  href={routes.public.industry(active.slug)}
                  className="inline-flex shrink-0 items-center gap-1 font-bold text-goplay-blue hover:underline"
                >
                  <span>See page</span>
                  <LuArrowRight aria-hidden className="size-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      }
    />
  );
}

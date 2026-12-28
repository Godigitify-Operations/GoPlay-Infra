"use client";

import Image from "next/image";
import { forwardRef } from "react";
import { LuArrowDown, LuPhone } from "react-icons/lu";

import { contactHeroCopy } from "@/content/contact";

type ContactHeroProps = {
  phoneHref: string;
  onSendClick: () => void;
};

export const ContactHero = forwardRef<HTMLElement, ContactHeroProps>(
  function ContactHero({ phoneHref, onSendClick }, ref) {
    return (
      <section
        ref={ref}
        data-section="01"
        data-name="Hero"
        data-theme="light"
        className="bg-[#F5F7FA] pt-8 pb-10 md:pt-12 md:pb-14"
      >
        <div className="mx-auto grid max-w-[1328px] grid-cols-1 items-center gap-8 px-5 md:px-10 lg:grid-cols-[1fr_minmax(0,560px)] lg:gap-12 lg:px-14">
          {/* Left */}
          <div>
            <p
              data-ct-hours
              className="inline-flex items-center gap-2 rounded-full border border-[#DFE6EC] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#142438] shadow-xs"
            >
              <span
                aria-hidden="true"
                className="ct-dot-breathe size-2 rounded-full bg-[#1B9800]"
              />
              <span>{contactHeroCopy.hoursPill}</span>
            </p>

            <h1
              data-ct-h1
              className="mt-5 text-[46px] leading-[0.98] font-extrabold tracking-[-0.045em] text-[#142438] sm:text-[64px] lg:text-[82px] xl:text-[96px]"
            >
              <span className="block overflow-hidden pb-1">
                <span data-ct-h1-line className="block will-change-transform">
                  {contactHeroCopy.titleLine1}
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-ct-h1-line className="block will-change-transform">
                  {contactHeroCopy.titleLine2}
                </span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span
                  data-ct-h1-line
                  className="inline-block will-change-transform"
                >
                  <span data-ct-marker className="ct-marker px-0.5">
                    {contactHeroCopy.titleHighlight}
                  </span>
                </span>
              </span>
            </h1>

            <p
              data-ct-hero-copy
              className="mt-4 max-w-[460px] text-[16px] leading-[1.55] text-[#4A5B73] sm:text-[17.5px]"
            >
              {contactHeroCopy.sub}
            </p>

            <div
              data-ct-hero-ctas
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={onSendClick}
                className="inline-flex h-[48px] cursor-pointer items-center gap-2 rounded-full bg-[#FFCC0D] px-6 text-[15px] font-bold text-[#142438] shadow-[0_10px_24px_rgba(255,204,13,0.35)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
              >
                <span>{contactHeroCopy.primaryCta}</span>
                <LuArrowDown aria-hidden className="size-4" />
              </button>
              <a
                href={phoneHref}
                className="inline-flex h-[48px] items-center gap-2 rounded-full border border-[#DCE3EA] bg-white px-6 text-[15px] font-semibold text-[#142438] transition-colors hover:border-[#142438]/30 hover:bg-[#FAFBFD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
              >
                <LuPhone aria-hidden className="size-4" />
                <span>{contactHeroCopy.secondaryCta}</span>
              </a>
            </div>
          </div>

          {/* Right: Photo with bottom glass audience chips */}
          <div
            data-ct-hero-photo
            className="relative h-[320px] w-full overflow-hidden rounded-[28px] bg-[#142438] shadow-[0_24px_56px_-22px_rgba(11,22,38,0.28)] sm:h-[420px] lg:h-[520px] lg:rounded-[34px]"
          >
            <Image
              src={contactHeroCopy.photo}
              alt={contactHeroCopy.photoAlt}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="ct-photo-drift object-cover will-change-transform"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
            />

            <div
              data-ct-chipbar
              className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center gap-2 rounded-full bg-white/92 px-3.5 py-2 shadow-lg backdrop-blur-md sm:right-auto sm:gap-3 sm:px-4"
            >
              {contactHeroCopy.audienceChips.map((chip) => (
                <span
                  key={chip.label}
                  data-ct-aud-chip
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#142438] sm:text-[12.5px]"
                >
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: chip.dot }}
                  />
                  <span>{chip.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  },
);

"use client";

import Image from "next/image";
import { LuArrowUpRight, LuClock, LuMapPin, LuPhone } from "react-icons/lu";

import { siteContact } from "@/config/site";
import { contactVisitCopy } from "@/content/contact";

type ContactVisitProps = {
  phoneHref: string;
};

export function ContactVisit({ phoneHref }: ContactVisitProps) {
  const officeAddress = siteContact.office
    ? `${siteContact.office.line1}, ${siteContact.office.line2}`
    : contactVisitCopy.mapCardFallback;
  const officeHours = siteContact.office?.hours ?? "Mon–Sat, 9:30 am – 6:30 pm";
  const directionsUrl =
    siteContact.office?.directionsUrl ??
    "https://www.google.com/maps/search/?api=1&query=GoPlay+Infra";

  return (
    <section
      id="visit"
      data-section="04"
      data-name="Visit us"
      data-theme="light"
      className="scroll-mt-20 bg-white py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-[1328px] grid-cols-1 items-center gap-8 px-5 md:px-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-12 lg:px-14">
        <div>
          <p
            data-ct-visit-item
            className="text-[11.5px] font-bold tracking-[0.14em] text-[#4A5B73] uppercase"
          >
            {contactVisitCopy.eyebrow}
          </p>
          <h2
            data-ct-visit-item
            className="mt-2.5 text-[28px] leading-[1.08] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[36px] lg:text-[40px]"
          >
            {contactVisitCopy.title}
          </h2>
          <p
            data-ct-visit-item
            className="mt-3 max-w-[420px] text-[15px] leading-[1.55] text-[#4A5B73]"
          >
            {contactVisitCopy.line}
          </p>

          <div data-ct-visit-item className="mt-6 flex flex-col gap-3.5">
            <div className="flex items-start gap-3">
              <LuMapPin
                aria-hidden
                className="mt-0.5 size-4.5 shrink-0 text-[#0033B8]"
              />
              <div>
                <p className="text-[12.5px] font-bold text-[#142438]">
                  Office address
                </p>
                <p className="text-[14px] text-[#4A5B73]">{officeAddress}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <LuClock
                aria-hidden
                className="mt-0.5 size-4.5 shrink-0 text-[#0033B8]"
              />
              <div>
                <p className="text-[12.5px] font-bold text-[#142438]">Open</p>
                <p className="text-[14px] text-[#4A5B73]">
                  {officeHours} · Sunday closed
                </p>
              </div>
            </div>
          </div>

          <div
            data-ct-visit-item
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#142438] px-5 text-[14px] font-bold text-white transition-colors hover:bg-[#0033B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
            >
              <span>{contactVisitCopy.directionsLabel}</span>
              <LuArrowUpRight aria-hidden className="size-4" />
            </a>
            <a
              href={phoneHref}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-[#DCE3EA] bg-white px-5 text-[14px] font-semibold text-[#142438] transition-colors hover:border-[#142438]/30 hover:bg-[#F5F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
            >
              <LuPhone aria-hidden className="size-4" />
              <span>{contactVisitCopy.callLabel}</span>
            </a>
          </div>
        </div>

        {/* Right: Reserved-height muted map card (CLS = 0) */}
        <div
          data-ct-map-card
          className="relative h-[320px] w-full overflow-hidden rounded-[28px] border border-[#E3E8EE] bg-[#EDF1F4] sm:h-[380px] lg:h-[420px]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 600 420"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <rect width="600" height="420" fill="#EDF1EE" />
            <path
              d="M40 310 Q180 260 300 320 T560 280 L600 420 L0 420Z"
              fill="#DFECD9"
            />
            <path
              d="M0 95 L600 135 M0 230 L600 210 M110 0 L150 420 M295 0 L285 420 M460 0 L490 420"
              stroke="#FFFFFF"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M0 165 L600 175 M200 0 L215 420 M380 0 L370 420"
              stroke="#FFFFFF"
              strokeWidth="6"
            />
            <rect x="65" y="45" width="75" height="40" rx="8" fill="#E1E7EA" />
            <rect x="315" y="55" width="110" height="55" rx="8" fill="#E1E7EA" />
            <rect x="175" y="255" width="85" height="48" rx="8" fill="#E1E7EA" />
            <rect x="415" y="235" width="115" height="62" rx="8" fill="#E1E7EA" />
          </svg>

          <div
            data-ct-map-pin
            className="pointer-events-none absolute top-[44%] left-[48%] -translate-x-1/2 -translate-y-full"
          >
            <span
              aria-hidden="true"
              className="ct-pin-pulse absolute bottom-0 left-1/2 -ml-4 size-8 rounded-full bg-[#0033B8]/35"
            />
            <svg
              viewBox="0 0 40 52"
              className="relative h-13 w-10 drop-shadow-[0_10px_14px_rgba(0,51,184,0.35)]"
              aria-hidden="true"
            >
              <path
                d="M20 0C9 0 0 9 0 20c0 14.5 20 32 20 32s20-17.5 20-32C40 9 31 0 20 0z"
                fill="#0033B8"
              />
              <circle cx="20" cy="20" r="7.5" fill="#FFCC0D" />
            </svg>
          </div>

          <div
            data-ct-office-card
            className="absolute right-4 bottom-4 flex max-w-[260px] items-center gap-3 rounded-[16px] border border-[#E6EBF0] bg-white p-3.5 shadow-[0_14px_30px_rgba(11,22,38,0.12)]"
          >
            <Image
              src="/images/logo.png"
              alt="GoPlay Infra"
              width={42}
              height={42}
              className="size-10 shrink-0 rounded-lg object-contain"
            />
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold text-[#142438]">
                {contactVisitCopy.mapCardTitle}
              </p>
              <p className="truncate text-[12px] text-[#4A5B73]">
                {officeAddress}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

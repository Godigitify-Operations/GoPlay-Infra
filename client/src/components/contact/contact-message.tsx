"use client";

import { forwardRef, useMemo } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { LuClock, LuMail, LuMapPin, LuPhone } from "react-icons/lu";

import {
  contactPanelCopy,
  getContactInfoRows,
  type ContactInfoRow,
} from "@/content/contact";

import { ContactForm } from "./contact-form";

function InfoIcon({ id }: { id: ContactInfoRow["id"] }) {
  switch (id) {
    case "address":
      return <LuMapPin aria-hidden className="size-5" strokeWidth={2} />;
    case "phone":
      return <LuPhone aria-hidden className="size-5" strokeWidth={2} />;
    case "whatsapp":
      return <FaWhatsapp aria-hidden className="size-5" />;
    case "email":
      return <LuMail aria-hidden className="size-5" strokeWidth={2} />;
    case "hours":
      return <LuClock aria-hidden className="size-5" strokeWidth={2} />;
  }
}

type ContactMessageProps = {
  formCardRef: React.RefObject<HTMLDivElement | null>;
  onFirstInteract: () => void;
};

export const ContactMessage = forwardRef<HTMLElement, ContactMessageProps>(
  function ContactMessage({ formCardRef, onFirstInteract }, ref) {
    const infoRows = useMemo(() => getContactInfoRows(), []);

    return (
      <section
        ref={ref}
        id="message"
        data-section="02"
        data-name="Send a message"
        data-theme="light"
        className="scroll-mt-20 bg-white py-12 md:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
          <div
            ref={formCardRef}
            data-ct-msg-card
            className="grid grid-cols-1 overflow-hidden rounded-[26px] border border-[#E5EAF0] bg-white shadow-[0_24px_60px_-24px_rgba(11,22,38,0.14)] lg:grid-cols-[43%_57%] lg:rounded-[32px]"
          >
            {/* Left: GoPlay Blue info panel */}
            <div
              data-ct-blue-panel
              className="relative flex flex-col justify-between overflow-hidden bg-[#0033B8] p-7 text-white sm:p-9 lg:p-10"
            >
              <div
                aria-hidden="true"
                className="ct-ring-spin pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border-[36px] border-white/[0.06]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-24 size-72 rounded-full border-[32px] border-white/[0.05]"
              />

              <div className="relative z-10">
                <span
                  data-ct-panel-copy
                  className="inline-flex rounded-full border border-white/25 px-3 py-1 text-[10.5px] font-bold tracking-[0.14em] text-white/90 uppercase"
                >
                  {contactPanelCopy.eyebrow}
                </span>

                <h2
                  data-ct-panel-copy
                  className="mt-4 text-[28px] leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-[34px]"
                >
                  <span className="block">{contactPanelCopy.titleLine1}</span>
                  <span className="block text-[#FFCC0D]">
                    {contactPanelCopy.titleLine2}
                  </span>
                </h2>

                <p
                  data-ct-panel-copy
                  className="mt-3 max-w-[360px] text-[14.5px] leading-[1.55] text-white/80"
                >
                  {contactPanelCopy.line}
                </p>

                <ul className="mt-7 flex flex-col gap-3.5">
                  {infoRows.map((row) => {
                    const inner = (
                      <div className="ct-info-row flex items-center gap-3.5">
                        <span className="ct-info-tile flex size-[48px] shrink-0 items-center justify-center rounded-[14px] bg-white/12 text-[#FFCC0D]">
                          <InfoIcon id={row.id} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12px] font-semibold text-white/65">
                            {row.label}
                          </p>
                          <p className="truncate text-[14.5px] font-bold text-white">
                            {row.value}
                          </p>
                          {row.subValue && (
                            <p className="text-[12.5px] text-white/70">
                              {row.subValue}
                            </p>
                          )}
                        </div>
                      </div>
                    );

                    return (
                      <li key={row.id} data-ct-info-row>
                        {row.href ? (
                          <a
                            href={row.href}
                            target={row.external ? "_blank" : undefined}
                            rel={
                              row.external ? "noopener noreferrer" : undefined
                            }
                            className="block rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-[#FFCC0D]"
                          >
                            {inner}
                          </a>
                        ) : (
                          inner
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/15 pt-5">
                <span className="text-[14px] font-semibold text-white/85">
                  {contactPanelCopy.quoteLabel}
                </span>
                <span
                  data-ct-free-pill
                  className="inline-flex rounded-full bg-[#FFCC0D] px-3.5 py-1 text-[12.5px] font-extrabold text-[#142438]"
                >
                  {contactPanelCopy.quoteBadge}
                </span>
              </div>
            </div>

            {/* Right: Unified interactive Contact + Quote form */}
            <ContactForm onFirstInteract={onFirstInteract} />
          </div>
        </div>
      </section>
    );
  },
);

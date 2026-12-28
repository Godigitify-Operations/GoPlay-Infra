"use client";

import Image from "next/image";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

import { contactDesks } from "@/content/contact";

export function ContactDesks() {
  return (
    <section
      data-section="03"
      data-name="The right desk"
      data-theme="light"
      className="bg-[#F5F7FA] py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        <div
          data-ct-desk-head
          className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"
        >
          <h2 className="text-[28px] leading-[1.08] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[36px] lg:text-[40px]">
            Or go straight to{" "}
            <span className="text-[#0033B8]">the right desk.</span>
          </h2>
          <p className="max-w-[360px] text-[14.5px] leading-[1.5] text-[#4A5B73]">
            Pick the one that fits, so your message reaches the right team first
            time.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-9 lg:grid-cols-4">
          {contactDesks.map((desk) => {
            const isInternal = desk.href.startsWith("/");
            const content = (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <Image
                    src={desk.photo}
                    alt={desk.photoAlt}
                    fill
                    loading="lazy"
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover will-change-transform"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1626]/92 via-[#0B1626]/42 to-[#0B1626]/22"
                />
                <div
                  aria-hidden="true"
                  className="ct-desk-sweep pointer-events-none absolute inset-y-0 left-0 z-10 w-[40%]"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)",
                  }}
                />

                <div className="relative z-10">
                  <span
                    data-ct-desk-tag
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/18 px-3 py-1 text-[10.5px] font-bold tracking-[0.1em] text-white uppercase backdrop-blur-md"
                  >
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full"
                      style={{ backgroundColor: desk.dot }}
                    />
                    <span>{desk.tag}</span>
                  </span>
                </div>

                <div className="relative z-10 mt-auto">
                  <h3 className="text-[20px] leading-[1.15] font-extrabold tracking-[-0.02em] text-white">
                    {desk.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-[1.45] text-white/80">
                    {desk.line}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/18 pt-3.5">
                    <span className="truncate text-[13px] font-bold text-white">
                      {desk.actionLabel}
                    </span>
                    <span className="ct-desk-arrow flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[#142438]">
                      <LuArrowRight aria-hidden className="size-4" />
                    </span>
                  </div>
                </div>
              </>
            );

            const cardCls =
              "ct-desk-card group relative flex h-[320px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#142438] p-5 text-white shadow-[0_14px_34px_-18px_rgba(11,22,38,0.26)] transition-transform duration-300 ease-out hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] lg:h-[360px]";

            return isInternal ? (
              <Link
                key={desk.tag}
                data-ct-desk-card
                href={desk.href}
                className={cardCls}
              >
                {content}
              </Link>
            ) : (
              <a
                key={desk.tag}
                data-ct-desk-card
                href={desk.href}
                className={cardCls}
              >
                {content}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

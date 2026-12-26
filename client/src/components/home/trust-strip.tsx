"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { LuMapPin, LuReceiptText, LuShieldCheck, LuWrench } from "react-icons/lu";

import { trustItems } from "@/content/home";
import { gsap, ScrollTrigger } from "@/lib/gsap";

function TrustIcon({ name }: { name: (typeof trustItems)[number]["icon"] }) {
  const cls = "size-6 md:size-7 stroke-[#0033B8]";
  switch (name) {
    case "receipt":
      return <LuReceiptText aria-hidden className={cls} strokeWidth={2} />;
    case "map-pin":
      return <LuMapPin aria-hidden className={cls} strokeWidth={2} />;
    case "shield-check":
      return <LuShieldCheck aria-hidden className={cls} strokeWidth={2} />;
    case "wrench":
      return <LuWrench aria-hidden className={cls} strokeWidth={2} />;
  }
}

export function TrustStrip() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ paused: true });

        tl.from(
          "[data-trust-icon] path, [data-trust-icon] circle, [data-trust-icon] rect, [data-trust-icon] line",
          {
            drawSVG: "0%",
            duration: 0.8,
            ease: "power2.out",
            stagger: 0.02,
          },
        ).from(
          "[data-trust-text]",
          {
            y: 16,
            opacity: 0,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.1,
          },
          0.15,
        );

        ScrollTrigger.create({
          trigger: root.current,
          start: "top 72%",
          once: true,
          onEnter: () => tl.play(),
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-label="Why customers trust GoPlay"
      className="w-full border-b border-[#DDE6EB] bg-white"
    >
      <ul className="mx-auto grid max-w-[1328px] grid-cols-2 md:grid-cols-4 md:divide-x md:divide-[#DDE6EB]">
        {trustItems.map((item) => (
          <li
            key={item.title}
            className="flex items-center gap-3 p-4 md:h-[104px] md:gap-4 md:px-8"
          >
            <span
              data-trust-icon
              className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-[#EEF3FF] text-[#0033B8] md:size-12"
            >
              <TrustIcon name={item.icon} />
            </span>
            <span data-trust-text className="min-w-0">
              <b className="block text-[14px] leading-snug font-semibold text-[#142438] md:text-[16px]">
                {item.title}
              </b>
              <span className="block text-[12px] leading-snug text-[#3A5B74] md:text-[14px]">
                {item.text}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

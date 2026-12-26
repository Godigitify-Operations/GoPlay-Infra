"use client";

import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { LuArrowRight } from "react-icons/lu";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import type { ServiceGroupConfig } from "@/content/services";
import { gsap, ScrollTrigger } from "@/lib/gsap";

import { ServiceCard } from "./service-card";

type ServicesGroupBlockProps = {
  group: ServiceGroupConfig;
};

export function ServicesGroupBlock({ group }: ServicesGroupBlockProps) {
  const blockRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const scope = blockRef.current;
      if (!scope || getMotionMode() === "reduced") return;

      const rule = scope.querySelector<HTMLElement>("[data-srv-rule]");
      const header = scope.querySelector<HTMLElement>("[data-srv-head]");
      const cards = Array.from(
        scope.querySelectorAll<HTMLElement>("[data-service-card]"),
      );

      if (rule) {
        gsap.set(rule, { scaleX: 0, transformOrigin: "0% 50%" });
      }
      if (header) {
        gsap.set(header, { y: 20, opacity: 0 });
      }
      if (cards.length) {
        gsap.set(cards, { y: 26, opacity: 0 });
      }

      ScrollTrigger.create({
        trigger: scope,
        start: "top 74%",
        once: true,
        onEnter: () => {
          if (header) {
            gsap.to(header, {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
          }
          if (rule) {
            gsap.to(rule, {
              scaleX: 1,
              duration: 0.85,
              ease: "power3.out",
              clearProps: "transform",
            });
          }
        },
      });

      if (cards.length) {
        ScrollTrigger.batch(cards, {
          start: "top 78%",
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.06,
              ease: "power3.out",
              overwrite: true,
              clearProps: "transform,opacity",
            });
          },
        });
      }
    },
    { scope: blockRef },
  );

  return (
    <section
      ref={blockRef}
      id={`group-${group.key}`}
      aria-labelledby={`service-group-heading-${group.key}`}
      className="scroll-mt-24"
    >
      {/* Group header (no 01 / 05 index line, no service count) */}
      <div
        data-srv-head
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h2
            id={`service-group-heading-${group.key}`}
            className="flex items-center gap-2.5 text-[24px] leading-[1.08] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[30px] lg:text-[34px]"
          >
            <span
              aria-hidden="true"
              className="size-3 shrink-0 rounded-full"
              style={{ backgroundColor: group.dot }}
            />
            <span>{group.name}</span>
          </h2>
          <p className="mt-1.5 max-w-[580px] text-[14.5px] leading-[1.5] text-[#4A5B73] sm:text-[15.5px]">
            {group.intro}
          </p>
        </div>

        <Link
          href={group.ctaHref}
          className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[#DDE2DC] bg-white px-4 py-2 text-[13.5px] font-bold text-[#142438] transition-colors hover:border-[#142438]/35 hover:bg-[#FAFBF9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:inline-flex"
        >
          <span>{group.ctaLabel}</span>
          <LuArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>

      {/* Coloured horizontal wiping rule */}
      <div
        data-srv-rule
        aria-hidden="true"
        className="mt-3.5 h-[2px] w-full origin-left rounded-full"
        style={{ backgroundColor: group.dot }}
      />

      {/* 2-column horizontal split cards on desktop, single column on mobile */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 lg:grid-cols-2 lg:gap-4">
        {group.services.map((service) => (
          <ServiceCard key={service.slug} service={service} group={group} />
        ))}
      </div>
    </section>
  );
}

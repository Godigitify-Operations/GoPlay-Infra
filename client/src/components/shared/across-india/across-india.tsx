"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useRef } from "react";
import { useGSAP } from "@gsap/react";
import {
  LuArrowRight,
  LuArrowUpRight,
  LuCircleDot,
  LuDribbble,
  LuFlag,
  LuFootprints,
  LuTrees,
  LuTrophy,
} from "react-icons/lu";

import { acrossIndia, company } from "@/content/company";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";

import { BentoCard } from "./bento-card";
import { CityMarquee } from "./city-marquee";
import { MilestoneLine } from "./milestone-line";
import { MiniBars } from "./mini-bars";
import { Odometer, rollOdometer } from "./odometer";

const IndiaMap = dynamic(
  () => import("./india-map").then((m) => m.IndiaMap),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="mt-2 flex h-[320px] w-full flex-1 items-center justify-center rounded-2xl bg-[#E9EFF6]/60 md:h-auto"
      >
        <span className="size-16 animate-pulse rounded-full bg-[#CFE9C6]" />
      </div>
    ),
  },
);

const sportIcons = [
  { label: "Football", Icon: LuCircleDot },
  { label: "Cricket", Icon: LuTrophy },
  { label: "Basketball", Icon: LuDribbble },
  { label: "Tennis", Icon: LuFlag },
  { label: "Running track", Icon: LuFootprints },
  { label: "Playground", Icon: LuTrees },
];

export type AcrossIndiaProps = {
  number: "02" | "04";
  ballStop?: boolean;
  id?: string;
  hideEyebrow?: boolean;
};

export function AcrossIndia({
  number,
  ballStop = false,
  id = "across-india",
  hideEyebrow = false,
}: AcrossIndiaProps) {
  const root = useRef<HTMLElement>(null);

  const handleMapLoaded = useCallback(() => {
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  useGSAP(
    () => {
      const scopeEl = root.current;
      if (!scopeEl) return;

      const q = gsap.utils.selector(scopeEl);
      const mm = gsap.matchMedia();

      // Desktop & Tablet (>=768px)
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const h2 = scopeEl.querySelector<HTMLElement>("[data-across-h2]");
          const split = h2
            ? SplitText.create(h2, {
                type: "lines",
                mask: "lines",
                linesClass: "overflow-hidden block line",
              })
            : null;

          // Header + yellow highlight swipe
          const headerTl = gsap.timeline({
            scrollTrigger: {
              trigger: "[data-across-header]",
              start: "top 70%",
              once: true,
            },
          });

          headerTl.from("[data-eyebrow-line]", {
            scaleX: 0,
            transformOrigin: "0 50%",
            duration: 0.6,
            ease: "power3.out",
          });
          if (split) {
            headerTl.from(
              split.lines,
              {
                yPercent: 110,
                duration: 0.9,
                ease: "power3.out",
                stagger: 0.08,
              },
              0.1,
            );
          }
          headerTl
            .from(
              "[data-hl]",
              {
                scaleX: 0,
                transformOrigin: "0 50%",
                duration: 0.7,
                ease: "power3.out",
              },
              0.7,
            )
            .from(
              "[data-across-sub]",
              { y: 12, opacity: 0, duration: 0.6, ease: "power3.out" },
              0.35,
            );

          // Bento grid entrance
          const tl = gsap.timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: {
              trigger: "[data-across-grid]",
              start: "top 68%",
              once: true,
            },
          });

          tl.from("[data-card]", {
            y: 40,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
          });

          // A: Map + HQ + pins + curved routes
          tl.from("[data-map-state]", { opacity: 0, duration: 0.6 }, 0.4)
            .from(
              "[data-map-state][data-has-project='true']",
              { fill: "#E9EFF6", duration: 0.5, stagger: 0.015 },
              0.65,
            )
            .from(
              "[data-hq-tag]",
              { scale: 0, opacity: 0, duration: 0.5, ease: "back.out(2)" },
              0.6,
            )
            .from(
              "[data-pin]",
              {
                y: -18,
                scale: 0.6,
                opacity: 0,
                transformOrigin: "50% 100%",
                duration: 0.55,
                ease: "back.out(2)",
                stagger: 0.045,
              },
              0.7,
            )
            .from(
              "[data-route]",
              { drawSVG: "0%", duration: 1.2, stagger: 0.05 },
              0.9,
            );

          // Odometers roll sequentially
          q("[data-odo]").forEach((el, i) => rollOdometer(tl, el, 0.5 + i * 0.1));

          // B: Bars grow
          tl.from(
            "[data-bar]",
            {
              scaleY: 0,
              transformOrigin: "50% 100%",
              duration: 0.6,
              stagger: 0.05,
            },
            0.9,
          );

          // D: Sport icons pop
          tl.from(
            "[data-sport-icon]",
            {
              scale: 0,
              opacity: 0,
              duration: 0.45,
              ease: "back.out(2)",
              stagger: 0.07,
            },
            1.2,
          );

          // E: Progress line + Sun Yellow ball rolls + milestone dots pop
          tl.fromTo(
            "[data-progress]",
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: "0 50%",
              duration: 1.6,
              ease: "power2.inOut",
            },
            1.2,
          )
            .fromTo(
              "[data-ball]",
              { left: "0%" },
              { left: "100%", duration: 1.6, ease: "power2.inOut" },
              1.2,
            )
            .to(
              "[data-ball]",
              { rotation: 720, duration: 1.6, ease: "power2.inOut" },
              1.2,
            )
            .from(
              "[data-milestone]",
              {
                scale: 0,
                duration: 0.35,
                ease: "back.out(2.2)",
                stagger: 0.75,
              },
              1.2,
            );

          // Continuous loops (paused whenever section is off-screen)
          const loops = [
            gsap.to("[data-route]", {
              strokeDashoffset: "-=24",
              duration: 1.2,
              ease: "none",
              repeat: -1,
              paused: true,
            }),
            ...q("[data-bar]").map((b, i) =>
              gsap.to(b, {
                scaleY: 0.82,
                duration: 1.1 + (i % 3) * 0.2,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
                delay: i * 0.1,
                paused: true,
              }),
            ),
            gsap.to("[data-ripple]", {
              scale: 2.4,
              opacity: 0,
              duration: 2.4,
              ease: "power1.out",
              repeat: -1,
              paused: true,
            }),
            gsap.to("[data-marquee='left']", {
              xPercent: -50,
              duration: 26,
              ease: "none",
              repeat: -1,
              paused: true,
            }),
            gsap.fromTo(
              "[data-marquee='right']",
              { xPercent: -50 },
              {
                xPercent: 0,
                duration: 30,
                ease: "none",
                repeat: -1,
                paused: true,
              },
            ),
            gsap.fromTo(
              "[data-card-bg] img",
              { scale: 1.05 },
              {
                scale: 1.16,
                duration: 18,
                ease: "sine.inOut",
                yoyo: true,
                repeat: -1,
                paused: true,
              },
            ),
          ];

          ScrollTrigger.create({
            trigger: scopeEl,
            start: "top bottom",
            end: "bottom top",
            onToggle: (s) => loops.forEach((t) => (s.isActive ? t.play() : t.pause())),
          });

          tl.eventCallback("onComplete", () => loops.forEach((t) => t.play()));

          // Scrubbed parallax on decorative background photo wrappers
          q("[data-card-bg]").forEach((bg) =>
            gsap.fromTo(
              bg,
              { yPercent: -8 },
              {
                yPercent: 8,
                ease: "none",
                scrollTrigger: {
                  trigger: bg,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            ),
          );

          return () => {
            split?.revert();
            loops.forEach((t) => t.kill());
          };
        },
      );

      // Mobile (<768px): per-card triggers, cheap loops only (no parallax, no ken-burns, no flow)
      mm.add(
        "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        () => {
          const cards = q("[data-card]");
          cards.forEach((card) => {
            const cardTl = gsap.timeline({
              scrollTrigger: { trigger: card, start: "top 72%", once: true },
            });
            cardTl.from(card, {
              y: 28,
              opacity: 0,
              duration: 0.65,
              ease: "power3.out",
            });
            card
              .querySelectorAll("[data-odo]")
              .forEach((odo) => rollOdometer(cardTl, odo, 0.1));
            const bars = card.querySelectorAll("[data-bar]");
            if (bars.length) {
              cardTl.from(
                bars,
                {
                  scaleY: 0,
                  transformOrigin: "50% 100%",
                  duration: 0.5,
                  stagger: 0.03,
                },
                0.2,
              );
            }
          });

          const marqueeLeft = gsap.to("[data-marquee='left']", {
            xPercent: -50,
            duration: 26,
            ease: "none",
            repeat: -1,
            paused: true,
          });
          const marqueeRight = gsap.fromTo(
            "[data-marquee='right']",
            { xPercent: -50 },
            { xPercent: 0, duration: 30, ease: "none", repeat: -1, paused: true },
          );
          ScrollTrigger.create({
            trigger: scopeEl,
            start: "top bottom",
            end: "bottom top",
            onToggle: (s) => {
              if (s.isActive) {
                marqueeLeft.play();
                marqueeRight.play();
              } else {
                marqueeLeft.pause();
                marqueeRight.pause();
              }
            },
          });

          return () => {
            marqueeLeft.kill();
            marqueeRight.kill();
          };
        },
      );

      // Desktop hover lift (-6px), subtle 3D tilt (±4°), light sweep, photo zoom (1.2)
      mm.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const cards = q("[data-card]");
          const cleanups: (() => void)[] = [];

          cards.forEach((card) => {
            const rx = gsap.quickTo(card, "rotationX", {
              duration: 0.4,
              ease: "power3.out",
            });
            const ry = gsap.quickTo(card, "rotationY", {
              duration: 0.4,
              ease: "power3.out",
            });
            const lift = gsap.quickTo(card, "y", {
              duration: 0.35,
              ease: "power3.out",
            });
            gsap.set(card, { transformPerspective: 900 });

            const move = (ev: Event) => {
              const e = ev as PointerEvent;
              const r = card.getBoundingClientRect();
              ry(((e.clientX - r.left) / r.width - 0.5) * 8);
              rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
            };
            const enter = () => {
              lift(-6);
              const sweep = card.querySelector("[data-sweep]");
              if (sweep) {
                gsap.fromTo(
                  sweep,
                  { xPercent: -140 },
                  { xPercent: 320, duration: 1, ease: "power2.out" },
                );
              }
              const bgImg = card.querySelector("[data-card-bg] img");
              if (bgImg) gsap.to(bgImg, { scale: 1.2, duration: 1.1 });
            };
            const leave = () => {
              rx(0);
              ry(0);
              lift(0);
              const bgImg = card.querySelector("[data-card-bg] img");
              if (bgImg) gsap.to(bgImg, { scale: 1.1, duration: 1.1 });
            };

            card.addEventListener("pointermove", move);
            card.addEventListener("pointerenter", enter);
            card.addEventListener("pointerleave", leave);

            cleanups.push(() => {
              card.removeEventListener("pointermove", move);
              card.removeEventListener("pointerenter", enter);
              card.removeEventListener("pointerleave", leave);
            });
          });

          return () => cleanups.forEach((fn) => fn());
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id={id}
      data-section={number}
      data-name="Across India"
      data-theme="light"
      data-minute={number === "02" ? "7" : undefined}
      data-thread={number === "04" ? "04" : undefined}
      className="bg-[#F5F7FA] py-12 md:py-16"
    >
      <div className="mx-auto max-w-[1328px] px-4 sm:px-6 lg:px-14">
        {/* Header Row */}
        <div
          data-across-header
          data-thread-anchor={number === "04" ? "04" : undefined}
          className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-[680px]">
            {!hideEyebrow ? (
              <p className="flex items-center gap-2.5 text-[12px] font-semibold tracking-[0.12em] text-[#0033B8] uppercase">
                <span className="inline-flex h-5 items-center rounded-[6px] bg-[#0033B8] px-2 text-[11px] font-bold tracking-[0.04em] text-white">
                  {number}
                </span>
                <span
                  data-eyebrow-line
                  aria-hidden="true"
                  className="inline-block h-[2px] w-5 bg-[#0033B8]"
                />
                <span>{acrossIndia.eyebrow}</span>
              </p>
            ) : null}
            <h2
              data-across-h2
              className={
                hideEyebrow
                  ? "text-[30px] leading-[1.14] font-semibold tracking-[-0.025em] text-[#142438] md:text-[40px]"
                  : "mt-2.5 text-[30px] leading-[1.14] font-semibold tracking-[-0.025em] text-[#142438] md:text-[40px]"
              }
            >
              Grounds built across{" "}
              <span className="relative inline-block px-2 py-0.5 text-[#142438]">
                <span
                  data-hl
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[8px] bg-[#FFCC0D]"
                />
                <span className="relative">the country.</span>
              </span>
            </h2>
            <p
              data-across-sub
              className="mt-2 max-w-[640px] text-[15px] leading-[1.55] text-[#3A5B74] md:text-[17px]"
            >
              {acrossIndia.sub}
            </p>
          </div>

          <Link
            href={acrossIndia.ctaHref}
            className="group inline-flex shrink-0 items-center gap-2 self-start text-[15px] font-semibold text-[#0033B8] transition-opacity hover:opacity-80 lg:self-auto"
          >
            <span>{acrossIndia.ctaLabel}</span>
            <LuArrowRight
              aria-hidden
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Bento Grid: compact normal-section height (~530px total on desktop) */}
        <div
          data-across-grid
          className="mt-6 grid grid-cols-1 gap-3 md:mt-8 md:grid-cols-6 md:gap-4 lg:grid-cols-12 lg:grid-rows-[255px_255px]"
        >
          {/* Card A: Map + sq ft (col 1-6, row 1-2) */}
          <BentoCard
            variant="map"
            dataHandoff={number === "04" ? "03-04:in" : undefined}
            className="h-[460px] md:col-span-6 md:h-[440px] lg:col-span-6 lg:row-span-2 lg:h-[526px]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <Odometer
                  id="sqft"
                  value={acrossIndia.sqft.value}
                  suffix={acrossIndia.sqft.suffix}
                  srLabel="2,50,000 plus square feet of sports surfaces installed"
                  className="text-[40px] font-bold tracking-[-0.03em] text-[#142438] md:text-[54px]"
                />
                <p className="mt-1.5 text-[14px] text-[#142438] md:text-[16px]">
                  {acrossIndia.sqft.labelBefore}
                  <span className="inline-block rounded-[6px] bg-[#FFCC0D] px-2 py-0.5 font-semibold text-[#142438]">
                    {acrossIndia.sqft.labelPill}
                  </span>
                </p>
              </div>
              <span className="hidden shrink-0 text-[11px] font-semibold tracking-[0.14em] text-[#3A5B74] uppercase sm:block">
                Projects map
              </span>
            </div>

            <IndiaMap
              pins={acrossIndia.pins}
              ballStop={ballStop}
              onLoaded={handleMapLoaded}
            />
          </BentoCard>

          {/* Card B: Projects + 12 live bars (col 7-9, row 1) */}
          <BentoCard
            bgImage="/images/photos/cricket-nets-lanes.webp"
            className="md:col-span-3 md:h-[260px] lg:col-span-3 lg:row-span-1 lg:h-[255px]"
          >
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#3A5B74] uppercase">
              Delivered
            </p>
            <Odometer
              id="projects"
              value={acrossIndia.projects.value}
              suffix={acrossIndia.projects.suffix}
              srLabel="150 plus projects handed over"
              className="mt-1.5 text-[40px] font-bold tracking-[-0.03em] text-[#142438] md:text-[46px]"
            />
            <p className="mt-1.5 max-w-[240px] text-[14px] leading-[1.4] text-[#142438] md:text-[15px]">
              projects handed over to schools, societies and academies.
            </p>
            <MiniBars
              values={acrossIndia.projects.monthly}
              caption="Last 12 months"
              linkHref={acrossIndia.ctaHref}
              linkLabel="View work"
            />
          </BentoCard>

          {/* Card C: Cities + 2-row opposite marquee chips (col 10-12, row 1) */}
          <BentoCard
            bgImage="/images/photos/track-aerial.webp"
            className="md:col-span-3 md:h-[260px] lg:col-span-3 lg:row-span-1 lg:h-[255px]"
          >
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#3A5B74] uppercase">
              Reach
            </p>
            <Odometer
              id="cities"
              value={acrossIndia.cities.value}
              suffix={acrossIndia.cities.suffix}
              srLabel="40 plus cities served"
              className="mt-1.5 text-[40px] font-bold tracking-[-0.03em] text-[#142438] md:text-[46px]"
            />
            <p className="mt-1.5 max-w-[220px] text-[14px] leading-[1.4] text-[#142438] md:text-[15px]">
              cities, with our own install crews.
            </p>
            <CityMarquee cities={acrossIndia.cities.list} />
          </BentoCard>

          {/* Card D: Products & services — GoPlay Blue with turf texture (col 7-9, row 2) */}
          <BentoCard
            variant="blue"
            bgImage="/images/photos/turf-closeup.webp"
            dataHandoff={
              number === "04" && !company.foundedYear ? "04-05:out" : undefined
            }
            className="md:col-span-3 md:h-[260px] lg:col-span-3 lg:row-span-1 lg:h-[255px]"
          >
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#D7E2FF] uppercase">
              One team
            </p>
            <div className="mt-2 flex items-start gap-5">
              <div>
                <Odometer
                  id="products"
                  value={acrossIndia.catalogue.products}
                  srLabel="26 products"
                  className="text-[40px] font-bold tracking-[-0.03em] text-white md:text-[44px]"
                />
                <span className="mt-0.5 block text-[13px] text-[#D7E2FF]">
                  products
                </span>
              </div>
              <span
                aria-hidden="true"
                className="h-12 w-px bg-white/25"
              />
              <div>
                <Odometer
                  id="services"
                  value={acrossIndia.catalogue.services}
                  srLabel="19 services"
                  className="text-[40px] font-bold tracking-[-0.03em] text-white md:text-[44px]"
                />
                <span className="mt-0.5 block text-[13px] text-[#D7E2FF]">
                  services
                </span>
              </div>
            </div>

            <p className="mt-2.5 text-[14px] leading-snug text-white">
              Design, supply, install and care.
            </p>

            <div className="mt-auto flex items-center justify-between gap-2 pt-3">
              <div className="flex items-center gap-1" aria-hidden="true">
                {sportIcons.map(({ label, Icon }) => (
                  <span
                    key={label}
                    data-sport-icon
                    title={label}
                    className="grid size-[30px] place-items-center rounded-full border border-white/22 bg-white/14 text-white"
                  >
                    <Icon className="size-3.5" strokeWidth={2} />
                  </span>
                ))}
              </div>
              <Link
                href={acrossIndia.catalogue.ctaHref}
                aria-label="Explore products"
                className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-white text-[#0033B8] shadow-xs transition-transform hover:scale-105"
              >
                <LuArrowUpRight aria-hidden className="size-4 stroke-[2.2]" />
              </Link>
            </div>
          </BentoCard>

          {/* Card E: Years + timeline + Sun Yellow rolling ball (hidden if founding year unconfirmed) */}
          {company.foundedYear ? (
            <BentoCard
              bgImage="/images/photos/playground-tower.webp"
              dataHandoff={number === "04" ? "04-05:out" : undefined}
              className="md:col-span-3 md:h-[260px] lg:col-span-3 lg:row-span-1 lg:h-[255px]"
            >
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#3A5B74] uppercase">
                Since {company.foundedYear}
              </p>
              <Odometer
                id="years"
                value={acrossIndia.years.value}
                suffix={acrossIndia.years.suffix}
                srLabel={`${acrossIndia.years.value} plus years of building grounds`}
                className="mt-1.5 text-[40px] font-bold tracking-[-0.03em] text-[#142438] md:text-[46px]"
              />
              <p className="mt-1.5 text-[14px] leading-[1.4] text-[#142438] md:text-[15px]">
                years of building grounds.
              </p>
              <MilestoneLine milestones={acrossIndia.years.milestones} />
            </BentoCard>
          ) : null}
        </div>
      </div>
    </section>
  );
}

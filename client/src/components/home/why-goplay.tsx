"use client";

import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { LuArrowRight } from "react-icons/lu";

import { whyGoplay } from "@/content/home";
import { gsap, ScrollTrigger } from "@/lib/gsap";

import { CertificatesCard } from "./certificates-card";
import { FloodlightCard } from "./floodlight-card";
import { HandoverCard } from "./handover-card";
import { HowWeWorkCard } from "./how-we-work-card";

export function WhyGoplay() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const scopeEl = root.current;
      if (!scopeEl) return;

      const q = gsap.utils.selector(scopeEl);
      const mm = gsap.matchMedia();

      // Header rolling word timeline (shared across desktop/tablet/mobile when motion allowed)
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const words = q("[data-roll-word]");
        const dashes = q("[data-roll-dash]");
        const unders = q("[data-roll-under]");

        gsap.set(words, { yPercent: 105, opacity: 0 });
        if (words[0]) gsap.set(words[0], { yPercent: 0, opacity: 1 });
        gsap.set(dashes, { scaleX: 0 });
        gsap.set(unders, { scaleX: 0 });

        const WORD_INTERVAL = 4.2;
        const rolling = gsap.timeline({ repeat: -1, paused: true });
        words.forEach((w, i) => {
          const next = words[(i + 1) % words.length];
          const at = i * WORD_INTERVAL;
          rolling
            .fromTo(
              unders[i],
              { scaleX: 0 },
              {
                scaleX: 1,
                transformOrigin: "0 50%",
                duration: 0.45,
                ease: "power2.out",
              },
              at + 0.2,
            )
            .fromTo(
              dashes[i],
              { scaleX: 0 },
              {
                scaleX: 1,
                transformOrigin: "0 50%",
                duration: WORD_INTERVAL,
                ease: "none",
              },
              at,
            )
            .set(dashes[i], { scaleX: 0 }, at + WORD_INTERVAL)
            .to(
              unders[i],
              {
                scaleX: 0,
                transformOrigin: "100% 50%",
                duration: 0.3,
                ease: "power2.in",
              },
              at + WORD_INTERVAL - 0.8,
            )
            .to(
              w,
              {
                yPercent: -105,
                opacity: 0,
                duration: 0.6,
                ease: "power3.inOut",
              },
              at + WORD_INTERVAL - 0.6,
            )
            .fromTo(
              next,
              { yPercent: 105, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.6,
                ease: "power3.inOut",
              },
              at + WORD_INTERVAL - 0.6,
            );
        });

        let headerInView = false;
        let headerHovered = false;

        const syncRolling = () => {
          if (headerInView && !document.hidden && !headerHovered) {
            rolling.resume();
          } else {
            rolling.pause();
          }
        };

        // Header entrance
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: {
              trigger: "[data-why-header]",
              start: "top 80%",
              once: true,
            },
          })
          .from("[data-why-chip]", { y: 14, opacity: 0, duration: 0.6 })
          .from("[data-why-line1]", { yPercent: 110, duration: 0.85 }, 0.1)
          .from(
            "[data-why-sub], [data-why-cta]",
            { y: 14, opacity: 0, duration: 0.6, stagger: 0.15 },
            0.5,
          )
          .call(
            () => {
              headerInView = true;
              syncRolling();
            },
            [],
            0.6,
          );

        ScrollTrigger.create({
          trigger: "[data-why-header]",
          start: "top bottom",
          end: "bottom top",
          onToggle: (s) => {
            headerInView = s.isActive;
            syncRolling();
          },
        });

        const onVis = () => syncRolling();
        document.addEventListener("visibilitychange", onVis);

        const h2 = scopeEl.querySelector<HTMLElement>("[data-why-h2]");
        const onEnter = () => {
          headerHovered = true;
          syncRolling();
        };
        const onLeave = () => {
          headerHovered = false;
          syncRolling();
        };
        h2?.addEventListener("pointerenter", onEnter);
        h2?.addEventListener("pointerleave", onLeave);
        h2?.addEventListener("focusin", onEnter);
        h2?.addEventListener("focusout", onLeave);

        return () => {
          rolling.kill();
          document.removeEventListener("visibilitychange", onVis);
          h2?.removeEventListener("pointerenter", onEnter);
          h2?.removeEventListener("pointerleave", onLeave);
          h2?.removeEventListener("focusin", onEnter);
          h2?.removeEventListener("focusout", onLeave);
        };
      });

      // Desktop & Tablet (>=768px) grid timeline
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const boxes = q("[data-check-box]");
          const steps = q("[data-step]");
          gsap.set(boxes, {
            backgroundColor: "#FFFFFF",
            borderColor: "#CBD5E1",
          });
          steps.forEach((s) => {
            s.dataset.state = "waiting";
          });

          const tl = gsap.timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: {
              trigger: "[data-why-grid]",
              start: "top 75%",
              once: true,
            },
          });

          tl.from("[data-card], [data-card-no-tilt]", {
            y: 40,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
          })
            .from(
              "[data-rail-fill]",
              {
                scaleY: 0,
                transformOrigin: "50% 0%",
                duration: 1.6,
                ease: "power2.inOut",
              },
              0.6,
            )
            .from(
              "[data-sheet='left']",
              { x: 0, y: 0, rotation: 0, duration: 0.9 },
              1.0,
            )
            .from(
              "[data-sheet='right']",
              { x: 0, y: 0, rotation: 0, duration: 0.9 },
              1.0,
            )
            .from("[data-sheet='mid']", { y: 0, duration: 0.9 }, 1.0)
            .to(
              boxes,
              {
                backgroundColor: "#1B9800",
                borderColor: "#1B9800",
                duration: 0.25,
                stagger: 0.35,
              },
              1.2,
            )
            .from(
              "[data-check-tick]",
              { drawSVG: "0%", duration: 0.3, stagger: 0.35 },
              1.3,
            )
            .fromTo(
              "[data-stamp]",
              { scale: 1.8, opacity: 0, rotation: -14 },
              {
                scale: 1,
                opacity: 1,
                rotation: -14,
                duration: 0.5,
                ease: "back.out(2)",
              },
              3.2,
            );

          const loop = gsap.timeline({
            repeat: -1,
            paused: true,
            repeatDelay: 0.6,
            onRepeat: () => {
              steps.forEach((s) => {
                s.dataset.state = "waiting";
              });
            },
          });

          steps.forEach((s, i) => {
            loop
              .call(
                () => {
                  s.dataset.state = "active";
                },
                [],
                i * 2,
              )
              .call(
                () => {
                  s.dataset.state = "done";
                },
                [],
                i * 2 + 1.6,
              );
          });
          loop.fromTo(
            "[data-rail-ball]",
            { top: "0%" },
            { top: "100%", duration: steps.length * 2, ease: "none" },
            0,
          );

          ScrollTrigger.create({
            trigger: scopeEl,
            start: "top bottom",
            end: "bottom top",
            onToggle: (s) => (s.isActive ? loop.play() : loop.pause()),
          });
          tl.eventCallback("onComplete", () => loop.play());

          return () => {
            loop.kill();
          };
        },
      );

      // Mobile (<768px): per-card triggers + step loop
      mm.add(
        "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        () => {
          const steps = q("[data-step]");
          steps.forEach((s) => {
            s.dataset.state = "waiting";
          });

          const loop = gsap.timeline({
            repeat: -1,
            paused: true,
            repeatDelay: 0.6,
            onRepeat: () => {
              steps.forEach((s) => {
                s.dataset.state = "waiting";
              });
            },
          });
          steps.forEach((s, i) => {
            loop
              .call(
                () => {
                  s.dataset.state = "active";
                },
                [],
                i * 2,
              )
              .call(
                () => {
                  s.dataset.state = "done";
                },
                [],
                i * 2 + 1.6,
              );
          });
          loop.fromTo(
            "[data-rail-ball]",
            { top: "0%" },
            { top: "100%", duration: steps.length * 2, ease: "none" },
            0,
          );

          ScrollTrigger.create({
            trigger: scopeEl,
            start: "top bottom",
            end: "bottom top",
            onToggle: (s) => (s.isActive ? loop.play() : loop.pause()),
          });

          const boxes = q("[data-check-box]");
          gsap.set(boxes, {
            backgroundColor: "#FFFFFF",
            borderColor: "#CBD5E1",
          });

          q("[data-card], [data-card-no-tilt]").forEach((card) => {
            const cTl = gsap.timeline({
              scrollTrigger: { trigger: card, start: "top 85%", once: true },
            });
            cTl.from(card, {
              y: 28,
              opacity: 0,
              duration: 0.65,
              ease: "power3.out",
            });

            const cardBoxes = card.querySelectorAll("[data-check-box]");
            if (cardBoxes.length) {
              cTl
                .to(
                  cardBoxes,
                  {
                    backgroundColor: "#1B9800",
                    borderColor: "#1B9800",
                    duration: 0.25,
                    stagger: 0.3,
                  },
                  0.3,
                )
                .from(
                  card.querySelectorAll("[data-check-tick]"),
                  { drawSVG: "0%", duration: 0.3, stagger: 0.3 },
                  0.4,
                )
                .fromTo(
                  card.querySelector("[data-stamp]"),
                  { scale: 1.6, opacity: 0, rotation: -14 },
                  {
                    scale: 1,
                    opacity: 1,
                    rotation: -14,
                    duration: 0.45,
                    ease: "back.out(2)",
                  },
                  1.9,
                );
            }
          });

          return () => {
            loop.kill();
          };
        },
      );

      // Hover lift (-6px), 3D tilt (±4°), light sweep on [data-card] (Card B excluded)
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
            };
            const leave = () => {
              rx(0);
              ry(0);
              lift(0);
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
      id="why-goplay"
      data-section="03"
      data-name="Why GoPlay"
      data-theme="light"
      data-minute="12"
      aria-labelledby="why-goplay-heading"
      className="bg-white py-12 md:py-16"
    >
      <div className="mx-auto max-w-[1328px] px-4 sm:px-6 lg:px-14">
        {/* Split Header (1.35fr / 1fr, gap 64px, bottom aligned) */}
        <div
          data-why-header
          className="grid grid-cols-1 gap-4 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12"
        >
          {/* Left column: 03 chip + H2 with rolling blue word + 4 story dashes */}
          <div>
            <p
              data-why-chip
              className="inline-flex items-center gap-2 rounded-full bg-[#EEF3FF] py-1 pr-3 pl-1 text-[12px] font-semibold text-[#0033B8]"
            >
              <span className="grid size-[20px] place-items-center rounded-full bg-[#0033B8] text-[10px] font-bold text-white">
                {whyGoplay.chip.number}
              </span>
              <span>{whyGoplay.chip.label}</span>
            </p>

            <h2
              id="why-goplay-heading"
              data-why-h2
              aria-label={whyGoplay.title.ariaLabel}
              className="mt-3 text-[30px] leading-[1.08] font-bold tracking-[-0.03em] text-[#142438] md:text-[42px]"
            >
              <span aria-hidden="true" className="block overflow-hidden">
                <span data-why-line1 className="block">
                  {whyGoplay.title.line1}
                </span>
              </span>

              {/* Rolling word slot (hidden under reduced motion) */}
              <span
                aria-hidden="true"
                className="mt-1 inline-grid overflow-hidden pb-1.5 text-[#0033B8] motion-reduce:hidden"
              >
                {whyGoplay.title.rolling.map((word) => (
                  <span
                    key={word}
                    data-roll-word
                    className="relative col-start-1 row-start-1 inline-block w-fit whitespace-nowrap will-change-transform"
                  >
                    <span>{word}</span>
                    <span
                      data-roll-under
                      className="absolute inset-x-0 bottom-0 h-[0.08em] origin-left rounded-full bg-[#1B9800] will-change-transform"
                    />
                  </span>
                ))}
              </span>

              {/* Static fallback for reduced motion */}
              <span
                aria-hidden="true"
                className="mt-2 hidden text-[24px] leading-snug font-semibold text-[#0033B8] motion-reduce:block md:text-[32px]"
              >
                Designed, supplied, built, cared for.
              </span>
            </h2>

            {/* 4 story progress dashes (hidden under reduced motion) */}
            <div
              aria-hidden="true"
              className="mt-4 flex items-center gap-2 motion-reduce:hidden"
            >
              {whyGoplay.title.rolling.map((word) => (
                <span
                  key={`dash-${word}`}
                  className="relative h-1 w-[22px] overflow-hidden rounded-full bg-[#DDE6EB]"
                >
                  <span
                    data-roll-dash
                    className="absolute inset-0 origin-left rounded-full bg-[#0033B8] will-change-transform"
                  />
                </span>
              ))}
            </div>
          </div>

          {/* Right column: divider + sub + CTA + Free across India dot */}
          <div className="lg:border-l lg:border-[#DDE6EB] lg:pl-10">
            <p
              data-why-sub
              className="text-[16px] leading-[1.6] text-[#3A5B74] md:text-[18px]"
            >
              {whyGoplay.sub}
            </p>

            <div
              data-why-cta
              className="mt-6 flex flex-wrap items-center gap-4"
            >
              <Link
                href={whyGoplay.cta.href}
                className="group inline-flex h-[50px] w-full shrink-0 items-center justify-center gap-2 rounded-[12px] bg-[#0033B8] px-6 text-[15px] font-semibold text-white shadow-xs transition-colors hover:bg-[#002899] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:w-auto"
              >
                <span>{whyGoplay.cta.label}</span>
                <LuArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

              <span className="inline-flex items-center gap-2 text-[14px] font-medium text-[#3A5B74]">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-[#1B9800]"
                />
                <span>{whyGoplay.note}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Bento Grid: compact normal-section height (~586px total on desktop) */}
        <div
          data-why-grid
          className="mt-6 grid grid-cols-1 gap-3 md:mt-8 md:grid-cols-6 md:gap-4 lg:grid-cols-12 lg:grid-rows-[285px_285px]"
        >
          <HowWeWorkCard />
          <FloodlightCard />
          <CertificatesCard />
          <HandoverCard />
        </div>
      </div>
    </section>
  );
}

"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuArrowRight, LuLayers } from "react-icons/lu";

import { routes } from "@/config/routes";
import {
  customProjects,
  serviceGroupsHome,
  servicesSectionMeta,
  type HomeServiceGroup,
} from "@/content/home";
import { gsap, MOTION } from "@/lib/gsap";
import { add, defaultReveal } from "@/lib/motion/reveal-presets";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

function GroupPlaceholderIcon({
  id,
  accent,
}: {
  id: HomeServiceGroup["id"];
  accent: string;
}) {
  if (id === "fitness") {
    return (
      <svg
        viewBox="0 0 120 120"
        className="h-28 w-28 md:h-36 md:w-36"
        fill="none"
        aria-hidden="true"
      >
        <line
          x1="22"
          y1="60"
          x2="98"
          y2="60"
          stroke={accent}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect
          x="16"
          y="38"
          width="14"
          height="44"
          rx="5"
          stroke={accent}
          strokeWidth="6"
        />
        <rect
          x="32"
          y="46"
          width="10"
          height="28"
          rx="4"
          stroke={accent}
          strokeWidth="5"
        />
        <rect
          x="90"
          y="38"
          width="14"
          height="44"
          rx="5"
          stroke={accent}
          strokeWidth="6"
        />
        <rect
          x="78"
          y="46"
          width="10"
          height="28"
          rx="4"
          stroke={accent}
          strokeWidth="5"
        />
      </svg>
    );
  }

  // Furniture bench line icon matching the canvas placeholder
  return (
    <svg
      viewBox="0 0 140 120"
      className="h-28 w-32 md:h-36 md:w-40"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="32"
        y="22"
        width="76"
        height="28"
        rx="4"
        stroke={accent}
        strokeWidth="6"
      />
      <line
        x1="18"
        y1="64"
        x2="122"
        y2="64"
        stroke={accent}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <line
        x1="18"
        y1="80"
        x2="122"
        y2="80"
        stroke={accent}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <line
        x1="34"
        y1="50"
        x2="34"
        y2="104"
        stroke={accent}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <line
        x1="106"
        y1="50"
        x2="106"
        y2="104"
        stroke={accent}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ServicesRows() {
  const sectionRef = useRef<HTMLElement>(null);
  const floatPhotoRef = useRef<HTMLDivElement>(null);
  const floatImgRef = useRef<HTMLImageElement>(null);
  const bodyRefs = useRef<Array<HTMLDivElement | null>>([]);
  const headRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevOpenRef = useRef<string | null>("surfaces");

  const [openId, setOpenId] = useState<string | null>("surfaces");
  const [verbsPaused, setVerbsPaused] = useState(false);

  // Pause heading verb loop when off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setVerbsPaused(!entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Entrance reveal (runs once per page load)
  useReveal(sectionRef, {
    build: (tl, q, ctx) => {
      defaultReveal(tl, q, ctx);
      add(
        tl,
        q('[data-sv="stat"]'),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: "power3.out" },
        0.35,
      );
      add(
        tl,
        q('[data-sv="rule"]'),
        { scaleX: 0, transformOrigin: "0% 50%" },
        { scaleX: 1, duration: 0.9, stagger: 0.09, ease: "power3.out" },
        0.3,
      );
      add(
        tl,
        q('[data-sv="row-head"]'),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: "power3.out" },
        0.4,
      );
      add(
        tl,
        q('[data-sv="open-item"]'),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.05, ease: "power3.out" },
        0.5,
      );
      add(
        tl,
        q('[data-sv="open-photo"]'),
        { clipPath: "inset(100% 0% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.85,
          ease: "expo.out",
        },
        0.5,
      );
      add(
        tl,
        q('[data-sv="open-photo"] img'),
        { scale: 1.18 },
        { scale: 1.0, duration: 1.1, ease: "expo.out" },
        0.5,
      );
      add(
        tl,
        q('[data-sv="bottom-strip"]'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
        0.75,
      );
    },
  });

  // Desktop cursor-follow floating photo (hover:hover & pointer:fine only)
  useGSAP(
    () => {
      const root = sectionRef.current;
      const photoEl = floatPhotoRef.current;
      if (!root || !photoEl) return;

      const mm = gsap.matchMedia();
      mm.add(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const xTo = gsap.quickTo(photoEl, "x", {
            duration: 0.5,
            ease: "power3.out",
          });
          const yTo = gsap.quickTo(photoEl, "y", {
            duration: 0.5,
            ease: "power3.out",
          });
          const rTo = gsap.quickTo(photoEl, "rotation", {
            duration: 0.6,
            ease: "power3.out",
          });

          let lastX = 0;
          const onMove = (ev: Event) => {
            const e = ev as PointerEvent;
            const rect = root.getBoundingClientRect();
            xTo(e.clientX - rect.left + 28);
            yTo(e.clientY - rect.top - 75);
            const vx = e.clientX - lastX;
            rTo(gsap.utils.clamp(-8, 8, vx * 0.45));
            lastX = e.clientX;
          };

          root.addEventListener("pointermove", onMove);
          return () => {
            root.removeEventListener("pointermove", onMove);
            gsap.set(photoEl, { autoAlpha: 0, scale: 0.9 });
          };
        },
      );
    },
    { scope: sectionRef },
  );

  // Smooth accordion open / close animations
  useGSAP(
    () => {
      const reduced = window.matchMedia(MOTION.reducedQuery).matches;
      const prevId = prevOpenRef.current;
      prevOpenRef.current = openId;

      // Hide floating photo whenever an accordion item changes
      if (floatPhotoRef.current) {
        gsap.to(floatPhotoRef.current, {
          autoAlpha: 0,
          scale: 0.9,
          duration: 0.2,
          ease: "power2.out",
        });
      }

      serviceGroupsHome.forEach((group, idx) => {
        const body = bodyRefs.current[idx];
        if (!body) return;
        const isOpen = group.id === openId;
        const wasOpen = group.id === prevId;

        if (isOpen === wasOpen) {
          // Ensure initial mount state matches CSS cleanly without replaying
          gsap.set(body, {
            height: isOpen ? "auto" : 0,
            opacity: isOpen ? 1 : 0,
          });
          return;
        }

        gsap.killTweensOf(body);

        if (reduced) {
          gsap.set(body, {
            height: isOpen ? "auto" : 0,
            opacity: isOpen ? 1 : 0,
          });
          return;
        }

        if (isOpen) {
          gsap.fromTo(
            body,
            { height: 0, opacity: 0 },
            {
              height: "auto",
              opacity: 1,
              duration: 0.48,
              ease: "power3.inOut",
              onComplete: () => {
                gsap.set(body, { height: "auto" });
              },
            },
          );

          const links = body.querySelectorAll("[data-sv-anim='link']");
          const photoCard = body.querySelector("[data-sv-anim='photo']");
          const photoImg = photoCard?.querySelector("img");
          const chips = body.querySelectorAll("[data-sv-anim='chip']");

          if (links.length) {
            gsap.fromTo(
              links,
              { opacity: 0, y: 12 },
              {
                opacity: 1,
                y: 0,
                duration: 0.42,
                stagger: 0.045,
                delay: 0.14,
                ease: "power3.out",
              },
            );
          }

          if (chips.length) {
            gsap.fromTo(
              chips,
              { opacity: 0, y: 8 },
              {
                opacity: 1,
                y: 0,
                duration: 0.35,
                stagger: 0.04,
                delay: 0.25,
                ease: "power2.out",
              },
            );
          }

          if (photoCard) {
            gsap.fromTo(
              photoCard,
              { clipPath: "inset(100% 0% 0% 0%)" },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.72,
                delay: 0.12,
                ease: "expo.out",
              },
            );
          }

          if (photoImg) {
            gsap.fromTo(
              photoImg,
              { scale: 1.15 },
              { scale: 1.0, duration: 0.95, delay: 0.12, ease: "expo.out" },
            );
          }
        } else {
          gsap.to(body, {
            height: 0,
            opacity: 0,
            duration: 0.38,
            ease: "power3.inOut",
          });
        }
      });
    },
    { scope: sectionRef, dependencies: [openId] },
  );

  const handleToggleRow = (groupId: string, idx: number) => {
    const isOpening = openId !== groupId;
    setOpenId(isOpening ? groupId : null);

    if (isOpening) {
      const btn = headRefs.current[idx];
      if (btn) {
        window.requestAnimationFrame(() => {
          const top = btn.getBoundingClientRect().top;
          if (top < 100) {
            window.scrollTo({
              top: window.scrollY + top - 100,
              behavior: "smooth",
            });
          }
        });
      }
    }
  };

  const handleRowPointerEnter = (group: HomeServiceGroup) => {
    if (group.id === openId || !group.photo) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) return;

    const img = floatImgRef.current;
    const box = floatPhotoRef.current;
    if (!img || !box) return;
    img.src = group.photo;
    img.alt = "";
    gsap.to(box, {
      autoAlpha: 1,
      scale: 1,
      duration: 0.28,
      ease: "power2.out",
    });
  };

  const handleRowPointerLeave = () => {
    const box = floatPhotoRef.current;
    if (!box) return;
    gsap.to(box, {
      autoAlpha: 0,
      scale: 0.9,
      duration: 0.22,
      ease: "power2.out",
    });
  };

  return (
    <section
      ref={sectionRef}
      data-section="07"
      data-name="Services"
      data-theme="dark"
      data-minute="36"
      data-reveal-section
      data-verbs-paused={verbsPaused ? "true" : "false"}
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-x-clip bg-[#142438] text-white"
    >
      {/* Top-right soft GoPlay Blue radial glow (desktop only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 hidden h-[680px] w-[680px] rounded-full lg:block"
        style={{
          background:
            "radial-gradient(circle, rgba(0,51,184,0.45) 0%, transparent 65%)",
        }}
      />

      {/* Desktop cursor-follow floating photo */}
      <div
        ref={floatPhotoRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-30 hidden h-[150px] w-[220px] overflow-hidden rounded-[14px] border border-white/15 bg-[#0E1B2B] opacity-0 shadow-[0_20px_40px_rgba(0,0,0,0.45)] will-change-transform lg:block"
        style={{ visibility: "hidden", transform: "scale(0.9)" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={floatImgRef}
          src="/images/catalogue/football.jpg"
          alt=""
          className="h-full w-full object-cover"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1328px] px-5 py-8 md:px-10 md:py-10 lg:px-14 lg:py-11">
        {/* Header row */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[700px]">
            <div
              data-reveal="eyebrow"
              className="flex items-center gap-3 text-[12px] font-semibold tracking-[0.14em] uppercase"
            >
              <span className="font-bold text-[#FFCC0D]">
                {servicesSectionMeta.number}
              </span>
              <span
                data-reveal="eyebrow-line"
                aria-hidden="true"
                className="h-[1px] w-10 bg-white/30"
              />
              <span className="text-[#B8C7D6]">
                {servicesSectionMeta.eyebrow}
              </span>
            </div>

            <h2
              id="services-heading"
              aria-label={servicesSectionMeta.headingAria}
              data-reveal="text"
              className="mt-2.5 text-[30px] leading-[1.06] font-bold tracking-[-0.035em] text-white md:text-[40px] lg:text-[44px]"
            >
              We{" "}
              <span
                className="goplay-verb"
                style={{ ["--verb-idx" as string]: 0 }}
              >
                design
              </span>
              ,{" "}
              <span
                className="goplay-verb"
                style={{ ["--verb-idx" as string]: 1 }}
              >
                supply
              </span>
              ,<br className="hidden sm:inline" />{" "}
              <span
                className="goplay-verb"
                style={{ ["--verb-idx" as string]: 2 }}
              >
                install
              </span>{" "}
              and{" "}
              <span
                className="goplay-verb"
                style={{ ["--verb-idx" as string]: 3 }}
              >
                care
              </span>
              .
            </h2>
          </div>

          {/* Right stats */}
          <div className="flex shrink-0 items-center gap-7 md:gap-8">
            <div data-sv="stat">
              <p className="text-[36px] leading-none font-bold tracking-[-0.03em] text-white tabular-nums md:text-[40px]">
                {servicesSectionMeta.groupsCount}
              </p>
              <p className="mt-1.5 text-[12.5px] text-[#9FB3C8]">
                {servicesSectionMeta.groupsLabel}
              </p>
            </div>

            <span
              aria-hidden="true"
              className="h-10 w-[1px] bg-white/15"
            />

            <div data-sv="stat">
              <p className="text-[36px] leading-none font-bold tracking-[-0.03em] text-[#FFCC0D] tabular-nums md:text-[40px]">
                {servicesSectionMeta.totalCount}
              </p>
              <p className="mt-1.5 text-[12.5px] text-[#9FB3C8]">
                {servicesSectionMeta.totalLabel}
              </p>
            </div>
          </div>
        </div>

        {/* Accordion rows */}
        <div className="mt-6 md:mt-7">
          {serviceGroupsHome.map((group, idx) => {
            const isOpen = group.id === openId;
            const headId = `service-row-head-${group.id}`;
            const panelId = `service-row-panel-${group.id}`;
            const isTwoCol = group.items.length >= 4;
            const countLabel =
              group.items.length === 1
                ? "1 service"
                : `${group.items.length} services`;

            return (
              <div
                key={group.id}
                onPointerEnter={() => handleRowPointerEnter(group)}
                onPointerLeave={handleRowPointerLeave}
              >
                {/* Animated top hairline */}
                <div
                  data-sv="rule"
                  aria-hidden="true"
                  className="h-[1px] w-full bg-white/15"
                />

                {/* Accordion head */}
                <button
                  ref={(el) => {
                    headRefs.current[idx] = el;
                  }}
                  id={headId}
                  data-sv="row-head"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => handleToggleRow(group.id, idx)}
                  className="group grid w-full cursor-pointer grid-cols-[40px_1fr_42px] items-center gap-3 py-3.5 text-left focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D] lg:grid-cols-[72px_1fr_140px_44px] lg:gap-4"
                >
                  <span
                    className={cn(
                      "text-[14.5px] font-semibold tabular-nums transition-colors duration-200 md:text-[15.5px]",
                      isOpen ? "text-[#FFCC0D]" : "text-[#7F93A8]",
                    )}
                  >
                    {group.number}
                  </span>

                  <span className="text-[20px] leading-[1.15] font-bold tracking-[-0.025em] text-white transition-transform duration-300 ease-out group-hover:lg:translate-x-3 md:text-[26px] lg:text-[30px]">
                    {group.name}
                  </span>

                  <span className="hidden text-right text-[13.5px] font-medium text-[#9FB3C8] lg:block">
                    {countLabel}
                  </span>

                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-[40px] w-[40px] items-center justify-center rounded-full border transition-all duration-300 lg:h-[44px] lg:w-[44px]",
                      isOpen
                        ? "rotate-90 border-[#FFCC0D] bg-[#FFCC0D] text-[#142438]"
                        : "border-white/25 bg-transparent text-white group-hover:border-white group-hover:bg-white group-hover:text-[#142438]",
                    )}
                  >
                    <LuArrowRight className="h-4.5 w-4.5" strokeWidth={2} />
                  </span>
                </button>

                {/* Accordion body */}
                <div
                  ref={(el) => {
                    bodyRefs.current[idx] = el;
                  }}
                  id={panelId}
                  role="region"
                  aria-labelledby={headId}
                  className="overflow-hidden"
                  style={{
                    height: isOpen ? "auto" : 0,
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="grid grid-cols-1 gap-4 pb-5 lg:grid-cols-[72px_1fr_360px] lg:items-start lg:gap-4 lg:pb-6 xl:grid-cols-[72px_1fr_400px]">
                    {/* Desktop left indent spacer */}
                    <div className="hidden lg:block" aria-hidden="true" />

                    {/* Left details */}
                    <div className="min-w-0 lg:pr-6">
                      <p
                        data-sv={isOpen ? "open-item" : undefined}
                        className="max-w-[500px] text-[14.5px] leading-[1.5] text-[#C9D6E3] md:text-[15.5px]"
                      >
                        {group.line}
                      </p>

                      {/* Service links */}
                      <div
                        className={cn(
                          "mt-3.5 grid grid-cols-1 gap-2",
                          isTwoCol && "sm:grid-cols-2",
                        )}
                      >
                        {group.items.map((item, itemIdx) => (
                          <Link
                            key={item.slug}
                            href={routes.public.service(item.slug)}
                            data-sv={isOpen ? "open-item" : undefined}
                            data-sv-anim="link"
                            className="group/link flex items-center justify-between gap-2.5 rounded-[12px] border border-white/10 bg-white/[0.05] px-3.5 py-2 text-[14px] font-medium text-white transition-colors duration-200 hover:border-white/25 hover:bg-white/[0.11] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D]"
                          >
                            <span className="flex min-w-0 items-baseline gap-2">
                              <span
                                aria-hidden="true"
                                className="shrink-0 text-[12px] font-semibold tabular-nums"
                                style={{ color: group.accent }}
                              >
                                {idx + 1}.{itemIdx + 1}
                              </span>
                              <span className="leading-[1.25]">{item.name}</span>
                            </span>
                            <LuArrowRight
                              className="h-3.5 w-3.5 shrink-0 text-[#C9D6E3] transition-transform duration-200 group-hover/link:translate-x-1 group-hover/link:text-white"
                              aria-hidden="true"
                            />
                          </Link>
                        ))}
                      </div>

                      {/* Best for chips */}
                      <div
                        data-sv={isOpen ? "open-item" : undefined}
                        className="mt-3.5 flex flex-wrap items-center gap-1.5"
                      >
                        <span className="mr-1 text-[10.5px] font-semibold tracking-[0.12em] text-[#7F93A8] uppercase">
                          Best for
                        </span>
                        {group.bestFor.map((tag) => (
                          <span
                            key={tag}
                            data-sv-anim="chip"
                            className="rounded-full border border-white/20 px-2.5 py-0.5 text-[12px] font-medium text-[#C9D6E3]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right group photo card */}
                    <div
                      data-sv={isOpen ? "open-photo" : undefined}
                      data-sv-anim="photo"
                      className="relative h-[190px] w-full overflow-hidden rounded-[18px] border border-white/10 bg-[#0F1E31] sm:h-[220px] lg:h-[235px]"
                    >
                      {group.photo ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={group.photo}
                          alt={`${group.name} by GoPlay Infra`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center"
                          style={{
                            background:
                              "radial-gradient(circle at 50% 42%, rgba(44,68,98,0.55) 0%, #0F1E31 72%)",
                          }}
                        >
                          <GroupPlaceholderIcon
                            id={group.id}
                            accent={group.accent}
                          />
                        </div>
                      )}

                      {/* Bottom dark scrim */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#091320]/85 via-[#091320]/35 to-transparent"
                      />

                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4 md:p-5">
                        <span className="text-[14px] font-semibold text-white">
                          {group.short} by GoPlay
                        </span>

                        <Link
                          href={`${routes.public.services}#${group.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-[#142438] transition-colors duration-200 hover:bg-[#FFCC0D] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D]"
                        >
                          <span>Explore</span>
                          <LuArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Closing bottom hairline */}
          <div
            data-sv="rule"
            aria-hidden="true"
            className="h-[1px] w-full bg-white/15"
          />
        </div>

        {/* Bottom custom design & project development strip */}
        <div
          data-sv="bottom-strip"
          className="mt-5 flex flex-col gap-4 rounded-[18px] border border-dashed border-white/22 bg-white/[0.05] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between md:mt-6 md:px-6 md:py-4"
        >
          <div className="flex items-start gap-3.5 sm:items-center">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#FFCC0D] text-[#142438]"
            >
              <LuLayers className="h-5 w-5" strokeWidth={2} />
            </span>

            <div>
              <h3 className="text-[16px] leading-[1.3] font-bold text-white md:text-[17px]">
                {customProjects.title}
              </h3>
              <p className="mt-0.5 text-[13.5px] text-[#B8C7D6]">
                {customProjects.text}
              </p>
            </div>
          </div>

          <Link
            href={customProjects.cta.href}
            className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#0033B8] px-4 text-[13.5px] font-semibold text-white transition-colors duration-200 hover:bg-[#002892] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#FFCC0D] sm:w-auto"
          >
            <span>{customProjects.cta.label}</span>
            <LuArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

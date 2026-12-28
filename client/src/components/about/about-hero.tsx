"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuArrowDown, LuArrowRight } from "react-icons/lu";

import { scrollToEl } from "@/components/motion/smooth-scroll";
import { aboutHero, heroPhotos, type AboutHeroPhoto } from "@/content/about";
import { gsap, MOTION } from "@/lib/gsap";
import { cn } from "@/lib/utils";

import { LineMarker } from "./line-marker";

const MOWING_STRIPES_BG = {
  backgroundColor: "#178A00",
  backgroundImage:
    "repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 28px, transparent 28px, transparent 56px)",
} as const;

const NET_MESH_STYLE = {
  backgroundImage:
    "repeating-linear-gradient(45deg, rgba(20,36,56,0.16) 0px, rgba(20,36,56,0.16) 1.5px, transparent 1.5px, transparent 14px), repeating-linear-gradient(-45deg, rgba(20,36,56,0.16) 0px, rgba(20,36,56,0.16) 1.5px, transparent 1.5px, transparent 14px)",
  maskImage: "linear-gradient(to bottom, #000 0%, #000 28%, transparent 100%)",
  WebkitMaskImage:
    "linear-gradient(to bottom, #000 0%, #000 28%, transparent 100%)",
} as const;

const SWING_KEYFRAMES = [17, -12, 8, -5, 2.5, 0];

type HangingPhotoCardProps = {
  photo: AboutHeroPhoto;
  isFlipped: boolean;
  isSwinging: boolean;
  onToggleFlip: (id: string, swingEl: HTMLDivElement | null) => void;
};

function HangingPhotoCard({
  photo,
  isFlipped,
  isSwinging,
  onToggleFlip,
}: HangingPhotoCardProps) {
  const swingRef = useRef<HTMLDivElement>(null);

  return (
    <div
      data-about-drop
      className={cn(
        "relative flex shrink-0 flex-col items-center",
        !photo.mobileVisible && "hidden lg:flex",
      )}
    >
      {/* Wind lean wrapper */}
      <div
        className="about-wind flex flex-col items-center"
        style={{ "--wind-factor": photo.windFactor } as React.CSSProperties}
      >
        {/* Continuous gentle sway wrapper */}
        <div
          data-swinging={isSwinging ? "true" : "false"}
          className="flex flex-col items-center"
        >
          <div
            className="about-sway flex flex-col items-center"
            style={
              {
                "--sway-deg": photo.swayDeg,
                "--sway-dur": `${photo.swayDur}s`,
                "--sway-delay": `${photo.swayDelay}s`,
              } as React.CSSProperties
            }
          >
            {/* Click pendulum swing wrapper */}
            <div
              ref={swingRef}
              className="about-swing flex flex-col items-center"
            >
              {/* Hanging cord (desktop vs mobile length, balanced proportions) */}
              <span
                aria-hidden="true"
                className="block w-[1.5px] bg-[#142438]/35 lg:hidden"
                style={{
                  height: `${24 + Math.round((photo.mobileCord ?? 40) * 0.78)}px`,
                }}
              />
              <span
                aria-hidden="true"
                className="hidden w-[1.5px] bg-[#142438]/35 lg:block"
                style={{
                  height: `${28 + Math.round(photo.desktopCord * 0.78)}px`,
                }}
              />

              {/* Sun Yellow clip */}
              <span
                aria-hidden="true"
                className="relative z-10 -mt-[4px] -mb-[8px] block h-[17px] w-[13px] rounded-[4px] bg-[#FFCC0D] shadow-[0_3px_6px_rgba(20,36,56,0.22)] ring-1 ring-[#142438]/12"
              />

              {/* Interactive card (valid HTML: <Link> sits as a sibling of <button>) */}
              <div
                className={cn(
                  "group relative h-[128px] w-[112px] [perspective:900px] transition-transform duration-300 ease-out lg:h-[154px] lg:w-[140px]",
                  !isFlipped && "lg:hover:scale-[1.07]",
                )}
              >
                <button
                  type="button"
                  aria-pressed={isFlipped}
                  aria-label={
                    isFlipped
                      ? `${photo.caption}: flip back to photo`
                      : `${photo.caption}: flip for project details`
                  }
                  onClick={() => onToggleFlip(photo.id, swingRef.current)}
                  className="block h-full w-full cursor-pointer rounded-[18px] text-left focus-visible:outline-[3px] focus-visible:outline-offset-[4px] focus-visible:outline-[#0033B8]"
                >
                  <div
                    data-flipped={isFlipped ? "true" : "false"}
                    className="about-card-inner relative h-full w-full rounded-[18px]"
                  >
                    {/* Front face */}
                    <div className="about-card-face absolute inset-0 rounded-[18px] bg-white p-[6px] shadow-[0_18px_40px_-18px_rgba(20,36,56,0.45)]">
                      <div className="relative h-full w-full overflow-hidden rounded-[13px] bg-[#DDE6EB]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          loading={photo.eager ? "eager" : "lazy"}
                          draggable={false}
                          className="h-full w-full object-cover object-center"
                        />

                        {/* Hover / focus caption pill (hidden while flipped) */}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "pointer-events-none absolute inset-x-1.5 bottom-1.5 flex items-center gap-1.5 rounded-[10px] bg-[#0B1626]/82 px-2 py-1.5 text-[10px] leading-tight font-semibold text-white backdrop-blur-sm transition-[transform,opacity] duration-200",
                            isFlipped
                              ? "translate-y-2 opacity-0"
                              : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100",
                          )}
                        >
                          <span className="size-1.5 shrink-0 rounded-full bg-[#FFCC0D]" />
                          <span className="truncate">
                            {photo.caption} &middot; tap
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Back face (Ink #0B1626) */}
                    <div className="about-card-face about-card-back absolute inset-0 flex flex-col justify-between rounded-[18px] bg-[#0B1626] p-3 text-white shadow-[0_18px_40px_-18px_rgba(20,36,56,0.5)] lg:p-3.5">
                      <div>
                        <span className="block text-[9.5px] font-bold tracking-[0.12em] text-[#FFCC0D] uppercase lg:text-[10px]">
                          {photo.caption}
                        </span>
                        {photo.project ? (
                          <>
                            <span className="mt-1.5 block text-[13px] leading-snug font-extrabold text-white lg:text-[15px]">
                              {photo.project.name}
                            </span>
                            <span className="mt-1 block text-[11px] text-[#9FB3C8] lg:text-[12px]">
                              {photo.project.city} &middot; {photo.project.year}
                            </span>
                          </>
                        ) : (
                          <span className="mt-2 block text-[12px] leading-snug font-semibold text-[#D9E3EE] lg:text-[13px]">
                            Project details coming soon
                          </span>
                        )}
                      </div>

                      <span className="block text-[10px] font-medium text-[#7F93A8]">
                        tap to flip back
                      </span>
                    </div>
                  </div>
                </button>

                {/* Real project link placed outside <button> for valid HTML & focus order */}
                {isFlipped && photo.project ? (
                  <Link
                    href={`/projects/${photo.project.slug}`}
                    className="absolute right-3 bottom-8 left-3 z-20 inline-flex h-7 items-center justify-center gap-1 rounded-[8px] bg-[#FFCC0D] px-2 text-[11px] font-bold text-[#142438] transition-colors hover:bg-[#F2C000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span>View project</span>
                    <LuArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AboutHero() {
  const heroRef = useRef<HTMLElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const paintRef = useRef<HTMLSpanElement>(null);
  const machineRef = useRef<HTMLDivElement>(null);
  const swingCountRef = useRef<Record<string, number>>({});
  const flipTimersRef = useRef<Record<string, number>>({});
  const machineDoneRef = useRef(false);

  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [swingingIds, setSwingingIds] = useState<Record<string, boolean>>({});
  const [paused, setPaused] = useState(false);

  // Clear pending auto-flip-back timers on unmount
  useEffect(() => {
    const timers = flipTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  // Pause sway & scroll cue bob when hero is off-screen
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setPaused(!entries[0].isIntersecting),
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep parked machine aligned with right end of strip on resize
  useEffect(() => {
    const strip = stripRef.current;
    const machine = machineRef.current;
    if (!strip || !machine || typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => {
      if (!machineDoneRef.current) return;
      const targetX = Math.max(0, strip.offsetWidth - 40);
      gsap.set(machine, { x: targetX });
    });
    ro.observe(strip);
    return () => ro.disconnect();
  }, []);

  // Desktop pointer breeze (`--wind`: -3.5deg .. +3.5deg)
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia(MOTION.reducedQuery).matches) return;
    if (!window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches) {
      return;
    }

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const deg = ((e.clientX - r.left) / r.width - 0.5) * 7;
      el.style.setProperty("--wind", `${deg.toFixed(2)}deg`);
    };

    const onLeave = () => {
      el.style.setProperty("--wind", "0deg");
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.style.setProperty("--wind", "0deg");
    };
  }, []);

  // Load entrance animation (runs once per page view)
  useGSAP(
    () => {
      const root = heroRef.current;
      const strip = stripRef.current;
      const paint = paintRef.current;
      const machine = machineRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION.reducedQuery, () => {
        machineDoneRef.current = true;
        if (paint) gsap.set(paint, { scaleX: 1 });
        if (machine && strip) {
          gsap.set(machine, { left: 0, x: Math.max(0, strip.offsetWidth - 40) });
        }
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const drops = root.querySelectorAll<HTMLElement>("[data-about-drop]");
        const pill = root.querySelector<HTMLElement>("[data-about-pill]");
        const lines = root.querySelectorAll<HTMLElement>("[data-about-line]");
        const sub = root.querySelector<HTMLElement>("[data-about-sub]");
        const ctas = root.querySelector<HTMLElement>("[data-about-ctas]");
        const cue = root.querySelector<HTMLElement>("[data-about-cue]");
        const stripWrap = root.querySelector<HTMLElement>("[data-about-strip]");

        const getEndX = () =>
          strip ? Math.max(0, strip.offsetWidth - 40) : 0;

        const tl = gsap.timeline({ delay: 0.05 });

        if (drops.length) {
          tl.fromTo(
            drops,
            { yPercent: -115 },
            {
              yPercent: 0,
              duration: 1.1,
              ease: "back.out(1.4)",
              stagger: 0.07,
            },
            0,
          );
        }

        if (pill) {
          tl.fromTo(
            pill,
            { y: 26, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
            0.55,
          );
        }

        if (lines.length) {
          tl.fromTo(
            lines,
            { yPercent: 105 },
            {
              yPercent: 0,
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.13,
            },
            0.65,
          );
        }

        if (stripWrap) {
          tl.fromTo(
            stripWrap,
            { opacity: 0, scaleX: 0.96 },
            { opacity: 1, scaleX: 1, duration: 0.45, ease: "power2.out" },
            1.0,
          );
        }

        if (paint) {
          tl.fromTo(
            paint,
            { scaleX: 0, transformOrigin: "0% 50%" },
            { scaleX: 1, duration: 1.6, ease: "power1.inOut" },
            1.15,
          );
        }

        if (machine) {
          gsap.set(machine, { left: 0 });
          tl.fromTo(
            machine,
            { x: -6 },
            {
              x: getEndX,
              duration: 1.6,
              ease: "power1.inOut",
              onComplete: () => {
                machineDoneRef.current = true;
              },
            },
            1.15,
          );
        }

        if (sub) {
          tl.fromTo(
            sub,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
            1.25,
          );
        }

        if (ctas) {
          tl.fromTo(
            ctas,
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
            1.4,
          );
        }

        if (cue) {
          tl.fromTo(
            cue,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" },
            1.7,
          );
        }
      });

      return () => mm.revert();
    },
    { scope: heroRef },
  );

  const handleToggleFlip = (id: string, swingEl: HTMLDivElement | null) => {
    if (flipTimersRef.current[id]) {
      window.clearTimeout(flipTimersRef.current[id]);
      delete flipTimersRef.current[id];
    }

    const nextFlipped = !flippedIds[id];
    setFlippedIds((prev) => ({ ...prev, [id]: nextFlipped }));

    // Automatically flip back to normal front position after showing the back.
    if (nextFlipped) {
      flipTimersRef.current[id] = window.setTimeout(() => {
        delete flipTimersRef.current[id];
        setFlippedIds((prev) => ({ ...prev, [id]: false }));
      }, 2600);
    }

    if (!swingEl || window.matchMedia(MOTION.reducedQuery).matches) return;

    const count = (swingCountRef.current[id] ?? 0) + 1;
    swingCountRef.current[id] = count;
    const dir = count % 2 === 1 ? 1 : -1;

    setSwingingIds((prev) => ({ ...prev, [id]: true }));
    gsap.killTweensOf(swingEl);
    gsap.to(swingEl, {
      keyframes: SWING_KEYFRAMES.map((deg) => ({ rotate: deg * dir })),
      duration: 2.4,
      ease: "power1.out",
      onComplete: () => {
        setSwingingIds((prev) => ({ ...prev, [id]: false }));
      },
    });
  };

  const handleScrollToStory = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(aboutHero.scrollTargetId);
    if (!target) return;
    e.preventDefault();
    scrollToEl(target, -72);
  };

  return (
    <section
      ref={heroRef}
      data-section="01"
      data-name="Who we are"
      data-theme="light"
      data-thread="01"
      data-hero-paused={paused ? "true" : "false"}
      aria-labelledby="about-hero-heading"
      className="relative w-full overflow-hidden bg-[#F5F7FA]"
    >
      {/* Top sports net flush under the navbar (no white tape gap) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0"
      >
        <div
          className="h-[58px] w-full shadow-[inset_0_4px_10px_-6px_rgba(20,36,56,0.22)]"
          style={NET_MESH_STYLE}
        />
      </div>

      {/* Hanging photo cards row (desktop: 8 cards, mobile: 5 wider than screen) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center">
        <div className="pointer-events-auto flex items-start gap-4 lg:gap-[16px] xl:gap-[22px]">
          {heroPhotos.map((photo) => (
            <HangingPhotoCard
              key={photo.id}
              photo={photo}
              isFlipped={Boolean(flippedIds[photo.id])}
              isSwinging={Boolean(swingingIds[photo.id])}
              onToggleFlip={handleToggleFlip}
            />
          ))}
        </div>
      </div>

      {/* Centred heading block */}
      <div className="relative z-10 mx-auto flex max-w-[900px] flex-col items-center px-5 pt-[224px] pb-10 text-center sm:pt-[238px] lg:pt-[248px] lg:pb-12">
        {/* Eyebrow pill */}
        <p
          data-about-pill
          className="inline-flex h-[34px] items-center justify-center rounded-full bg-white px-4 text-[12.5px] font-bold text-[#142438] shadow-[0_8px_22px_-12px_rgba(20,36,56,0.28)]"
        >
          <span>{aboutHero.eyebrow}</span>
        </p>

        {/* H1 */}
        <h1
          id="about-hero-heading"
          className="mt-5 text-[36px] leading-[1.05] font-extrabold tracking-[-0.04em] text-[#142438] sm:text-[48px] lg:text-[56px] xl:text-[62px]"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-about-line className="inline-block will-change-transform">
              {aboutHero.title[0]}
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.12em]">
            <span data-about-line className="inline-block will-change-transform">
              {aboutHero.title[1].replace(aboutHero.titleHighlight, "")}
              <span className="text-[#1B9800]">
                {aboutHero.titleHighlight}
              </span>
            </span>
          </span>
        </h1>

        {/* Paint strip + animated line-marking machine */}
        <div
          data-about-strip
          data-handoff="01-02:out"
          aria-hidden="true"
          className="relative mt-6 flex w-[245px] flex-col items-start sm:w-[380px] lg:mt-7 lg:w-[480px]"
        >
          <div
            ref={stripRef}
            className="relative flex h-[17px] w-full items-center rounded-[10px] px-[7px] shadow-[0_8px_18px_-10px_rgba(20,36,56,0.45)]"
            style={MOWING_STRIPES_BG}
          >
            <span
              ref={paintRef}
              data-thread-anchor="01"
              className="block h-[6px] w-full origin-left rounded-full bg-white will-change-transform"
            />
          </div>

          <div
            ref={machineRef}
            className="pointer-events-none absolute -top-[26px] left-[calc(100%-40px)] will-change-transform"
          >
            <LineMarker />
          </div>
        </div>

        {/* Subtitle */}
        <p
          data-about-sub
          className="mt-5 max-w-[580px] text-[15.5px] leading-[1.58] text-[#4A5B70] sm:text-[16.5px] lg:mt-6 lg:text-[17px]"
        >
          {aboutHero.sub}
        </p>

        {/* CTAs */}
        <div
          data-about-ctas
          className="mt-7 flex w-full max-w-[420px] flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:items-center sm:gap-3.5"
        >
          <Link
            href={aboutHero.primary.href}
            className="group inline-flex h-[48px] items-center justify-center gap-2 rounded-full bg-[#FFCC0D] px-6 text-[14.5px] font-bold text-[#142438] shadow-[0_14px_28px_-14px_rgba(217,162,0,0.65)] transition-colors hover:bg-[#F2C000] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0033B8]"
          >
            <span>{aboutHero.primary.label}</span>
            <LuArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>

          <Link
            href={aboutHero.secondary.href}
            className="inline-flex h-[48px] items-center justify-center rounded-full border border-[#DDE6EB] bg-white px-6 text-[14.5px] font-bold text-[#142438] transition-colors hover:border-[#142438] focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0033B8]"
          >
            {aboutHero.secondary.label}
          </Link>
        </div>

        {/* Scroll cue */}
        <a
          data-about-cue
          href={`#${aboutHero.scrollTargetId}`}
          onClick={handleScrollToStory}
          className="mt-9 inline-flex flex-col items-center gap-2.5 text-[11.5px] font-semibold tracking-[0.16em] text-[#4A5B70] uppercase transition-colors hover:text-[#142438] focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-[#0033B8] lg:mt-10"
        >
          <span>{aboutHero.scrollCue}</span>
          <span className="about-scroll-bob flex size-9 items-center justify-center rounded-full border border-[#CBD5E1] bg-white text-[#142438]">
            <LuArrowDown className="h-4 w-4" aria-hidden="true" />
          </span>
        </a>
      </div>
    </section>
  );
}

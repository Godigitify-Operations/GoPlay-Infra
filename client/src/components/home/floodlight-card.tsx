"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { LuArrowRight } from "react-icons/lu";

import { whyGoplay } from "@/content/home";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";

export function FloodlightCard() {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      const pos = { x: 58, y: 62 };
      const apply = () => {
        el.style.setProperty("--sx", `${pos.x}%`);
        el.style.setProperty("--sy", `${pos.y}%`);
      };
      apply();

      const mm = gsap.matchMedia();

      // Desktop & tablet idle drift + smooth quickTo mouse follow
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
        const drift = gsap
          .timeline({
            repeat: -1,
            paused: true,
            onUpdate: apply,
            defaults: { ease: "sine.inOut", duration: 3 },
          })
          .to(pos, { x: 38, y: 58 })
          .to(pos, { x: 30, y: 78 })
          .to(pos, { x: 70, y: 72 })
          .to(pos, { x: 58, y: 62 });

        if (isDesktop) {
          ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            onToggle: (s) => (s.isActive ? drift.play() : drift.pause()),
          });
        }

        const toX = gsap.quickTo(pos, "x", {
          duration: 0.35,
          ease: "power3.out",
          onUpdate: apply,
        });
        const toY = gsap.quickTo(pos, "y", {
          duration: 0.35,
          ease: "power3.out",
          onUpdate: apply,
        });
        let pressed = false;

        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse" && !pressed) return;
          drift.pause();
          const r = el.getBoundingClientRect();
          toX(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
          toY(Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)));
        };
        const down = (e: PointerEvent) => {
          if ((e.target as Element).closest("button")) return;
          pressed = true;
          move(e);
        };
        const up = () => {
          pressed = false;
        };
        const leave = () => {
          pressed = false;
          if (isDesktop) drift.play();
        };

        el.addEventListener("pointermove", move);
        el.addEventListener("pointerdown", down);
        window.addEventListener("pointerup", up);
        el.addEventListener("pointerleave", leave);

        return () => {
          drift.kill();
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerdown", down);
          window.removeEventListener("pointerup", up);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: root },
  );

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const el = root.current;
    if (!el) return;
    const get = (v: string) =>
      parseFloat(getComputedStyle(el).getPropertyValue(v)) || 50;
    const step = 5;
    const deltas: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const d = deltas[e.key];
    if (!d) return;
    e.preventDefault();
    el.style.setProperty(
      "--sx",
      `${Math.min(100, Math.max(0, get("--sx") + d[0]))}%`,
    );
    el.style.setProperty(
      "--sy",
      `${Math.min(100, Math.max(0, get("--sy") + d[1]))}%`,
    );
  }

  const { lighting } = whyGoplay;

  return (
    <article
      ref={root}
      data-card-no-tilt
      className="relative h-[340px] overflow-hidden rounded-[22px] bg-[#0B1626] text-white md:col-span-6 md:h-[320px] md:rounded-[24px] lg:col-span-7 lg:h-[285px]"
      style={{ touchAction: "pan-y" }}
    >
      {/* Interactive photo canvas */}
      <div
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label="Night court photo. Use arrow keys to move the light."
        className="absolute inset-0 outline-none focus-visible:ring-4 focus-visible:ring-[#FFCC0D] focus-visible:ring-inset"
      >
        {/* Layer 1: Dark unlit base */}
        <Image
          src={lighting.imageOff}
          alt=""
          fill
          loading="lazy"
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover object-center brightness-[0.26] contrast-[1.08] saturate-[0.5]"
        />

        {/* Layer 2: Spotlight masked bright lit court */}
        <div
          className={cn(
            "goplay-spot pointer-events-none absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none",
            on ? "opacity-0" : "opacity-100",
          )}
        >
          <Image
            src={lighting.imageLit}
            alt=""
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Layer 3: Warm pulsing glow ring */}
        <div
          aria-hidden="true"
          className={cn(
            "goplay-glow pointer-events-none absolute",
            on && "opacity-0",
          )}
        />

        {/* Layer 4: Full-lit court when switch is ON */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 transition-opacity duration-[900ms] ease-out motion-reduce:duration-0",
            on ? "opacity-100" : "opacity-0",
          )}
        >
          <Image
            src={lighting.imageLit}
            alt=""
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover object-center brightness-[1.08]"
          />
        </div>
      </div>

      {/* Text readability gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[30%] bg-gradient-to-b from-[#0B1626]/65 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#0B1626]/90 via-[#0B1626]/45 to-transparent"
      />

      {/* Screen reader state announcement */}
      <span className="sr-only" aria-live="polite">
        {on ? "Floodlights on" : "Floodlights off"}
      </span>

      {/* Top controls row */}
      <div className="relative z-10 flex items-center justify-between gap-3 p-5 md:p-6">
        <span className="pointer-events-none inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B1626]/55 px-3.5 py-1.5 text-[12px] font-medium text-white backdrop-blur-md md:text-[13px]">
          <span className="hidden md:inline">
            {on ? "Lights on" : "Move here to light the court"}
          </span>
          <span className="md:hidden">
            {on ? "Lights on" : "Tap to light"}
          </span>
          {!on && (
            <LuArrowRight aria-hidden className="goplay-nudge-x size-3.5" />
          )}
        </span>

        <div className="flex items-center gap-2.5">
          <span className="hidden text-[13px] font-semibold text-white md:inline">
            Floodlights
          </span>
          <button
            type="button"
            aria-pressed={on}
            aria-label="Floodlights"
            onClick={() => setOn((prev) => !prev)}
            className={cn(
              "relative flex h-[30px] w-[52px] cursor-pointer items-center rounded-full p-1 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFCC0D]",
              on ? "bg-[#1B9800]" : "bg-white/28",
            )}
          >
            <span
              className={cn(
                "block size-[22px] rounded-full bg-white shadow-sm transition-transform duration-300 ease-out",
                on ? "translate-x-[22px]" : "translate-x-0",
              )}
            />
          </button>
        </div>
      </div>

      {/* Bottom copy + representative note */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 p-5 sm:flex-row sm:items-end sm:justify-between md:p-7">
        <div className="max-w-[380px]">
          <p className="text-[12px] font-semibold tracking-[0.12em] text-[#FFCC0D] uppercase">
            {lighting.eyebrow}
          </p>
          <h3 className="mt-1.5 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-white md:text-[28px]">
            {lighting.title}
          </h3>
          <p className="mt-1.5 text-[15px] leading-[1.45] text-[#DCE6F0] md:text-[16px]">
            {lighting.text}
          </p>
        </div>
        <span className="shrink-0 text-[11px] font-medium text-white/75">
          Representative image
        </span>
      </div>
    </article>
  );
}

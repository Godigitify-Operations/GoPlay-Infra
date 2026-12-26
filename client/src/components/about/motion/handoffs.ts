"use client";

import { gsap, ScrollTrigger } from "@/lib/gsap";

import { flipClone } from "./flip";

/**
 * Full-mode seam handoffs for About page ("One continuous build").
 * Zero side line, zero overlays — every transition runs inside neighbouring sections or as a brief fixed FLIP clone.
 */
export function initAboutHandoffs(wrapper: HTMLElement): () => void {
  const triggers: ScrollTrigger[] = [];
  const cleanups: Array<() => void> = [];

  // 01 -> 02: Hero hanging net drifts upward gently while Story Ink panel rises with rounded top corners.
  const hero = wrapper.querySelector<HTMLElement>('[data-section="01"]');
  const story = wrapper.querySelector<HTMLElement>('[data-section="02"]');
  if (hero && story) {
    const heroCards = hero.querySelector<HTMLElement>("[aria-label='GoPlay project highlights']")
      ?? hero.querySelector<HTMLElement>("[data-about-cards]");
    if (heroCards) {
      const t = gsap.to(heroCards, {
        y: -72,
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "bottom 92%",
          end: "bottom 20%",
          scrub: 0.6,
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }

    const tStory = gsap.fromTo(
      story,
      { clipPath: "inset(4% 0% 0% 0% round 34px 34px 0px 0px)" },
      {
        clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)",
        ease: "none",
        scrollTrigger: {
          trigger: story,
          start: "top 95%",
          end: "top 25%",
          scrub: 0.6,
        },
      },
    );
    if (tStory.scrollTrigger) triggers.push(tStory.scrollTrigger);
  }

  // 02 -> 03: Timed FLIP morph from Story's last chapter photo into How we work visual stage.
  const hww = wrapper.querySelector<HTMLElement>('[data-section="03"]');
  if (story && hww) {
    const st = ScrollTrigger.create({
      trigger: hww,
      start: "top 75%",
      once: true,
      onEnter: () => {
        const imgs = story.querySelectorAll<HTMLImageElement>("img");
        const outImg = imgs[imgs.length - 1] ?? null;
        const inStage =
          hww.querySelector<HTMLElement>("[data-hww-stage]") ??
          hww.querySelector<HTMLElement>("[data-hww='stage']");
        if (outImg && inStage) {
          const cleanup = flipClone(outImg, inStage, {
            startRadius: "16px",
            endRadius: "24px",
            duration: 0.62,
          });
          if (cleanup) cleanups.push(cleanup);
        }
      },
    });
    triggers.push(st);
  }

  // 03 -> 04: How we work stage gently settles down into rounded frame as Across India arrives.
  const across = wrapper.querySelector<HTMLElement>('[data-section="04"]');
  if (hww && across) {
    const stage =
      hww.querySelector<HTMLElement>("[data-hww-stage]") ??
      hww.querySelector<HTMLElement>("figure");
    if (stage) {
      const t = gsap.to(stage, {
        scale: 0.96,
        clipPath: "inset(0% 0% 0% 0% round 26px)",
        ease: "none",
        scrollTrigger: {
          trigger: across,
          start: "top 88%",
          end: "top 30%",
          scrub: 0.6,
        },
      });
      if (t.scrollTrigger) triggers.push(t.scrollTrigger);
    }
  }

  // 05 -> 06: Playbook darkens subtly as Squad Ink background rises with rounded top corners.
  const playbook = wrapper.querySelector<HTMLElement>('[data-section="05"]');
  const squad = wrapper.querySelector<HTMLElement>('[data-section="06"]');
  if (playbook && squad) {
    const pbBoard = playbook.querySelector<HTMLElement>('[data-pb="board"]');
    if (pbBoard) {
      const tDim = gsap.to(pbBoard, {
        filter: "brightness(0.62)",
        ease: "none",
        scrollTrigger: {
          trigger: squad,
          start: "top 85%",
          end: "top 25%",
          scrub: 0.6,
        },
      });
      if (tDim.scrollTrigger) triggers.push(tDim.scrollTrigger);
    }

    const tRise = gsap.fromTo(
      squad,
      { clipPath: "inset(4% 0% 0% 0% round 34px 34px 0px 0px)" },
      {
        clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)",
        ease: "none",
        scrollTrigger: {
          trigger: squad,
          start: "top 92%",
          end: "top 28%",
          scrub: 0.6,
        },
      },
    );
    if (tRise.scrollTrigger) triggers.push(tRise.scrollTrigger);
  }

  // 06 -> 07: Subtle daylight curtain trim at bottom of Squad uncovering Credentials paper desk.
  const creds = wrapper.querySelector<HTMLElement>('[data-section="07"]');
  if (squad && creds) {
    const tCurtain = gsap.to(squad, {
      clipPath: "inset(0% 0% 4% 0% round 0px 0px 28px 28px)",
      ease: "none",
      scrollTrigger: {
        trigger: creds,
        start: "top 88%",
        end: "top 35%",
        scrub: 0.6,
      },
    });
    if (tCurtain.scrollTrigger) triggers.push(tCurtain.scrollTrigger);
  }

  // 07 -> 08: Front paper on desk tilts briefly on its top hinge as Trusted board enters.
  const trusted = wrapper.querySelector<HTMLElement>('[data-section="08"]');
  if (creds && trusted) {
    const st = ScrollTrigger.create({
      trigger: trusted,
      start: "top 75%",
      once: true,
      onEnter: () => {
        const stack = creds.querySelector<HTMLElement>('[data-cr="stack"]');
        if (stack) {
          gsap.fromTo(
            stack,
            { rotateX: 0 },
            {
              rotateX: -8,
              duration: 0.28,
              yoyo: true,
              repeat: 1,
              ease: "power2.inOut",
              transformPerspective: 900,
              transformOrigin: "50% 0%",
            },
          );
        }
      },
    });
    triggers.push(st);
  }

  // 08 -> 09: Timed FLIP morph from Trusted board photo panel into Global CTA player frame.
  const cta = wrapper.querySelector<HTMLElement>('[data-section="09"]');
  if (trusted && cta) {
    const st = ScrollTrigger.create({
      trigger: cta,
      start: "top 80%",
      once: true,
      onEnter: () => {
        const outPanel = trusted.querySelector<HTMLElement>('[data-tb="panel"] img');
        const inPlayer = cta.querySelector<HTMLElement>('[data-cta="player"]');
        if (outPanel && inPlayer) {
          const cleanup = flipClone(outPanel, inPlayer, {
            startRadius: "20px",
            endRadius: "180px 180px 28px 28px",
            duration: 0.68,
          });
          if (cleanup) cleanups.push(cleanup);
        }
      },
    });
    triggers.push(st);
  }

  return () => {
    triggers.forEach((t) => t.kill());
    cleanups.forEach((fn) => fn());
  };
}

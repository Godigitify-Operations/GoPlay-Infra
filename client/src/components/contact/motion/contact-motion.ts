"use client";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export type ContactMotionHandle = {
  /** Instantly finishes Section 02 entrance so typing is never blocked. */
  finishMessageReveal: () => void;
  cleanup: () => void;
};

/**
 * Coordinates all 6 Contact page section entrances & ambient loops.
 * Reuses shared motion-capabilities & GSAP/ScrollTrigger.
 * Every entrance runs ONCE per page view; reduced motion shows final states immediately.
 */
export function initContactMotion(scope: HTMLElement): ContactMotionHandle {
  const mode = getMotionMode();
  let messageTl: gsap.core.Timeline | null = null;

  if (mode === "reduced") {
    return {
      finishMessageReveal: () => {},
      cleanup: () => {},
    };
  }

  const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
  const allowHeavy = mode === "full";

  const ctx = gsap.context(() => {
    const q = gsap.utils.selector(scope);

    // ─── 01 · Hero (page load) ───────────────────────────────────────────
    const hero = q('[data-section="01"]')[0] as HTMLElement | undefined;
    if (hero) {
      const hq = gsap.utils.selector(hero);
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      const pill = hq("[data-ct-hours]");
      const h1Lines = hq("[data-ct-h1-line]");
      const marker = hq("[data-ct-marker]");
      const copy = hq("[data-ct-hero-copy]");
      const ctas = hq("[data-ct-hero-ctas]");
      const photoMask = hq("[data-ct-hero-photo]");
      const photoImg = hq("[data-ct-hero-photo] img");
      const chipBar = hq("[data-ct-chipbar]");
      const chips = hq("[data-ct-chipbar] [data-ct-aud-chip]");

      if (pill.length) {
        tl.fromTo(
          pill,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5 },
          0,
        );
      }
      if (h1Lines.length) {
        tl.fromTo(
          h1Lines,
          { yPercent: 112 },
          { yPercent: 0, duration: 0.95, stagger: 0.1 },
          0.1,
        );
      }
      if (marker.length) {
        tl.fromTo(
          marker,
          { backgroundSize: "0% 38%" },
          { backgroundSize: "100% 38%", duration: 0.85, ease: "expo.inOut" },
          0.95,
        );
      }
      if (copy.length) {
        tl.fromTo(
          copy,
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
          0.42,
        );
      }
      if (ctas.length) {
        tl.fromTo(
          ctas,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
          0.52,
        );
      }
      if (photoMask.length) {
        tl.fromTo(
          photoMask,
          { clipPath: "inset(100% 0% 0% 0% round 34px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 34px)",
            duration: 1.15,
            ease: "expo.inOut",
          },
          0.22,
        );
      }
      if (photoImg.length) {
        tl.fromTo(
          photoImg,
          { scale: 1.24 },
          { scale: 1.04, duration: 1.7, ease: "power3.out" },
          0.22,
        );
      }
      if (chipBar.length) {
        tl.fromTo(
          chipBar,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55 },
          1.05,
        );
      }
      if (chips.length) {
        tl.fromTo(
          chips,
          { scale: 0.85, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.4,
            stagger: 0.06,
            ease: "back.out(1.6)",
          },
          1.15,
        );
      }

      // Desktop scroll parallax (Full mode only)
      if (allowHeavy && isDesktop && photoImg.length) {
        gsap.to(photoImg, {
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
        const heading = hq("[data-ct-h1]");
        if (heading.length) {
          gsap.to(heading, {
            opacity: 0.6,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });
        }
      }
    }

    // ─── 02 · Send a message (blue panel + white form) ───────────────────
    const msgSection = q('[data-section="02"]')[0] as HTMLElement | undefined;
    if (msgSection) {
      const mq = gsap.utils.selector(msgSection);
      const card = mq("[data-ct-msg-card]");
      const panel = mq("[data-ct-blue-panel]");
      const panelCopy = mq("[data-ct-panel-copy]");
      const infoRows = mq("[data-ct-info-row]");
      const freePill = mq("[data-ct-free-pill]");
      const formHead = mq("[data-ct-form-head]");
      const formChips = mq("[data-ct-form-chip]");
      const formFields = mq("[data-ct-field]");
      const formFoot = mq("[data-ct-form-foot]");

      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      messageTl = tl;

      if (card.length) {
        tl.fromTo(
          card,
          { y: 28, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75 },
          0,
        );
      }
      if (panel.length) {
        tl.fromTo(
          panel,
          { clipPath: "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95, ease: "expo.inOut" },
          0.18,
        );
      }
      if (panelCopy.length) {
        tl.fromTo(
          panelCopy,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.06 },
          0.52,
        );
      }
      if (infoRows.length) {
        tl.fromTo(
          infoRows,
          { x: -20, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.55, stagger: 0.07 },
          0.7,
        );
      }
      if (freePill.length) {
        tl.fromTo(
          freePill,
          { boxShadow: "0 0 0 0px rgba(255,204,13,0.65)" },
          {
            boxShadow: "0 0 0 10px rgba(255,204,13,0)",
            duration: 0.7,
            repeat: 1,
            ease: "power2.out",
          },
          1.35,
        );
      }
      if (formHead.length) {
        tl.fromTo(
          formHead,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.06 },
          0.35,
        );
      }
      if (formChips.length) {
        tl.fromTo(
          formChips,
          { y: 10, scale: 0.94, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.4, stagger: 0.04 },
          0.52,
        );
      }
      if (formFields.length) {
        tl.fromTo(
          formFields,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.04 },
          0.75,
        );
      }
      if (formFoot.length) {
        tl.fromTo(
          formFoot,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.05 },
          0.95,
        );
      }

      ScrollTrigger.create({
        trigger: msgSection,
        start: "top 72%",
        once: true,
        onEnter: () => tl.play(),
      });
    }

    // ─── 03 · The right desk (4 photo cards) ─────────────────────────────
    const deskSection = q('[data-section="03"]')[0] as HTMLElement | undefined;
    if (deskSection) {
      const dq = gsap.utils.selector(deskSection);
      const heading = dq("[data-ct-desk-head]");
      const cards = dq("[data-ct-desk-card]");
      const photos = dq("[data-ct-desk-card] img");
      const tags = dq("[data-ct-desk-tag]");

      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      if (heading.length) {
        tl.fromTo(heading, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65 }, 0);
      }
      if (cards.length) {
        tl.fromTo(
          cards,
          { y: 36, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, stagger: 0.08 },
          0.12,
        );
      }
      if (photos.length) {
        tl.fromTo(photos, { scale: 1.22 }, { scale: 1.04, duration: 1.5 }, 0.15);
      }
      if (tags.length) {
        tl.fromTo(
          tags,
          { scale: 0.85, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.45, stagger: 0.08, ease: "back.out(1.6)" },
          0.48,
        );
      }

      ScrollTrigger.create({
        trigger: deskSection,
        start: "top 72%",
        once: true,
        onEnter: () => tl.play(),
      });

      // Desktop scrubbed vertical photo offsets (cards stay level)
      if (allowHeavy && isDesktop) {
        photos.forEach((img, idx) => {
          const offset = idx % 2 === 0 ? -10 : 10;
          gsap.fromTo(
            img,
            { y: -offset },
            {
              y: offset,
              ease: "none",
              scrollTrigger: {
                trigger: deskSection,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        });
      }
    }

    // ─── 04 · Visit us ───────────────────────────────────────────────────
    const visitSection = q('[data-section="04"]')[0] as HTMLElement | undefined;
    if (visitSection) {
      const vq = gsap.utils.selector(visitSection);
      const copyItems = vq("[data-ct-visit-item]");
      const mapCard = vq("[data-ct-map-card]");
      const pin = vq("[data-ct-map-pin]");
      const officeCard = vq("[data-ct-office-card]");

      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      if (copyItems.length) {
        tl.fromTo(
          copyItems,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.06 },
          0,
        );
      }
      if (mapCard.length) {
        tl.fromTo(mapCard, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.1);
      }
      if (pin.length) {
        tl.fromTo(
          pin,
          { y: -40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: "back.out(2)" },
          0.55,
        );
      }
      if (officeCard.length) {
        tl.fromTo(
          officeCard,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55 },
          0.85,
        );
      }

      ScrollTrigger.create({
        trigger: visitSection,
        start: "top 72%",
        once: true,
        onEnter: () => tl.play(),
      });
    }

    // ─── 05 · What happens next (rolling ball across 3 steps) ────────────
    const nextSection = q('[data-section="05"]')[0] as HTMLElement | undefined;
    if (nextSection) {
      const nq = gsap.utils.selector(nextSection);
      const heading = nq("[data-ct-next-head]");
      const fillLine = nq("[data-ct-step-fill]");
      const ball = nq("[data-ct-step-ball]");
      const circles = nq("[data-ct-step-circle]");
      const texts = nq("[data-ct-step-text]");

      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      if (heading.length) {
        tl.fromTo(heading, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0);
      }

      if (isDesktop) {
        if (ball.length) {
          tl.fromTo(
            ball,
            { left: "0%", rotation: 0, opacity: 0 },
            { left: "100%", rotation: 720, opacity: 1, duration: 2.2, ease: "power2.inOut" },
            0.45,
          ).to(ball, { opacity: 0, duration: 0.25 }, 2.65);
        }
        if (fillLine.length) {
          tl.fromTo(
            fillLine,
            { scaleX: 0, transformOrigin: "0% 50%" },
            { scaleX: 1, duration: 2.2, ease: "power2.inOut" },
            0.45,
          );
        }
        const times = [0.45, 1.55, 2.55];
        circles.forEach((circle, idx) => {
          tl.to(
            circle,
            {
              backgroundColor: "#142438",
              color: "#FFFFFF",
              boxShadow: "0 0 0 6px rgba(255,204,13,0.45)",
              duration: 0.35,
            },
            times[idx] ?? 0.45 + idx * 0.9,
          );
        });
        texts.forEach((text, idx) => {
          tl.fromTo(
            text,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5 },
            times[idx] ?? 0.45 + idx * 0.9,
          );
        });
      } else {
        // Mobile: vertical sequence, ball hidden
        circles.forEach((circle, idx) => {
          tl.to(
            circle,
            {
              backgroundColor: "#142438",
              color: "#FFFFFF",
              boxShadow: "0 0 0 5px rgba(255,204,13,0.4)",
              duration: 0.3,
            },
            0.2 + idx * 0.45,
          );
        });
        texts.forEach((text, idx) => {
          tl.fromTo(
            text,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.45 },
            0.2 + idx * 0.45,
          );
        });
      }

      ScrollTrigger.create({
        trigger: nextSection,
        start: "top 70%",
        once: true,
        onEnter: () => tl.play(),
      });
    }

    // ─── 06 · Just looking around? ───────────────────────────────────────
    const exploreSection = q('[data-section="06"]')[0] as HTMLElement | undefined;
    if (exploreSection) {
      const eq = gsap.utils.selector(exploreSection);
      const head = eq("[data-ct-explore-head]");
      const chips = eq("[data-ct-explore-chip]");

      const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
      if (head.length) {
        tl.fromTo(head, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0);
      }
      if (chips.length) {
        tl.fromTo(
          chips,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.06 },
          0.1,
        );
      }

      ScrollTrigger.create({
        trigger: exploreSection,
        start: "top 80%",
        once: true,
        onEnter: () => tl.play(),
      });
    }
  }, scope);

  return {
    finishMessageReveal: () => {
      if (messageTl && messageTl.progress() < 1) {
        messageTl.progress(1);
      }
    },
    cleanup: () => ctx.revert(),
  };
}

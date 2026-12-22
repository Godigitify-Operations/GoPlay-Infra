"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll animations for the public site, driven by data attributes so section
 * components stay Server Components:
 *
 *   data-reveal="up"       fades and rises in
 *   data-reveal="stagger"  its children rise in one after another
 *   data-reveal="stripe"   brand stripe grows from the left
 *   data-reveal="count"    number counts up to data-count (suffix: data-suffix)
 *
 * Content is fully visible in the server HTML: nothing is hidden for search
 * engines, without JavaScript, or with "reduce motion" (then nothing animates).
 * Elements already on screen when found are left alone (no flash), except counters.
 */

const START = "top 88%";

function inView(el: Element) {
  return el.getBoundingClientRect().top < window.innerHeight * 0.88;
}

/**
 * True once React has hydrated the element. Changing a streamed-in section
 * before that (inline styles, counter text) makes React's hydration fail, so
 * those wait. React marks hydrated DOM nodes with an internal "__reactFiber$" key.
 */
function isHydrated(el: Element) {
  return Object.keys(el).some((key) => key.startsWith("__reactFiber$"));
}

function formatCount(value: number) {
  return Math.round(value).toLocaleString("en-IN");
}

function animate(el: HTMLElement) {
  const kind = el.dataset.reveal;
  const trigger = { trigger: el, start: START, once: true };

  if (kind === "count") {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const suffix = el.dataset.suffix ?? "";
    const counter = { value: 0 };
    gsap.to(counter, {
      value: target,
      duration: 1.4,
      ease: "power2.out",
      scrollTrigger: trigger,
      onStart: () => {
        el.textContent = `0${suffix}`;
      },
      onUpdate: () => {
        el.textContent = `${formatCount(counter.value)}${suffix}`;
      },
    });
    return;
  }

  if (inView(el)) return;

  if (kind === "stagger") {
    gsap.fromTo(
      el.children,
      { autoAlpha: 0, y: 28 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        ease: "power2.out",
        stagger: 0.08,
        scrollTrigger: trigger,
      },
    );
  } else if (kind === "stripe") {
    gsap.fromTo(
      el,
      { scaleX: 0, transformOrigin: "left center" },
      { scaleX: 1, duration: 1, ease: "power3.out", scrollTrigger: trigger },
    );
  } else {
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out", scrollTrigger: trigger },
    );
  }
}

export function ScrollMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", (context) => {
      const seen = new WeakSet<Element>();
      let waiting: HTMLElement[] = [];
      let frame = 0;
      let tries = 0;

      // Animate what is hydrated; check the rest again on the next frames.
      const flush = () => {
        frame = 0;
        const ready = waiting.filter((el) => el.isConnected && isHydrated(el));
        waiting = waiting.filter((el) => el.isConnected && !isHydrated(el));
        if (ready.length > 0) {
          // context.add keeps tweens made later (streamed content) in this context,
          // so mm.revert() cleans everything up on navigation.
          context.add(() => ready.forEach(animate));
          ScrollTrigger.refresh();
        }
        // Give up after ~10 s: unhydrated content simply stays visible, unanimated.
        if (waiting.length > 0 && ++tries < 600) frame = requestAnimationFrame(flush);
      };

      const scan = (root: ParentNode) => {
        const found: HTMLElement[] = [];
        if (root instanceof HTMLElement && root.dataset.reveal) found.push(root);
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => found.push(el));
        const fresh = found.filter((el) => !seen.has(el));
        if (fresh.length === 0) return;
        fresh.forEach((el) => seen.add(el));
        waiting.push(...fresh);
        tries = 0;
        if (!frame) frame = requestAnimationFrame(flush);
      };

      scan(document);

      // Sections inside <Suspense> stream in after the first render.
      const observer = new MutationObserver((mutations) => {
        for (const m of mutations) {
          m.addedNodes.forEach((node) => {
            if (node instanceof HTMLElement) scan(node);
          });
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
      return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      };
    });
    return () => mm.revert();
  }, [pathname]);

  return null;
}

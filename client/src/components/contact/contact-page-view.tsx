"use client";

import { useEffect, useRef, useState } from "react";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import { scrollToEl } from "@/components/motion/smooth-scroll";
import { siteContact } from "@/config/site";

import { ContactDesks } from "./contact-desks";
import { ContactExplore } from "./contact-explore";
import { ContactHero } from "./contact-hero";
import { ContactMessage } from "./contact-message";
import { ContactMobileBar } from "./contact-mobile-bar";
import { ContactNextSteps } from "./contact-next-steps";
import { ContactVisit } from "./contact-visit";
import {
  initContactMotion,
  type ContactMotionHandle,
} from "./motion/contact-motion";
import { pulseFormCard } from "./motion/form-motion";

export function ContactPageView() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const messageSectionRef = useRef<HTMLElement>(null);
  const formCardRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef<ContactMotionHandle | null>(null);

  const [showMobileBar, setShowMobileBar] = useState(false);

  const phoneHref = `tel:${siteContact.phone.replace(/\s+/g, "")}`;
  const waHref = `https://wa.me/${siteContact.whatsapp.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
    "Hi GoPlay, I have a question.",
  )}`;

  useEffect(() => {
    const scope = rootRef.current;
    if (!scope) return;
    const handle = initContactMotion(scope);
    motionRef.current = handle;

    // If arriving from /quote or with #message, jump cleanly to the form and pulse it once.
    const wantsForm =
      window.location.hash === "#message" ||
      new URLSearchParams(window.location.search).has("from");
    let timer = 0;
    if (wantsForm && messageSectionRef.current) {
      handle.finishMessageReveal();
      timer = window.setTimeout(() => {
        scrollToEl(messageSectionRef.current, -80);
        pulseFormCard(formCardRef.current);
      }, 120);
    }

    return () => {
      if (timer) window.clearTimeout(timer);
      handle.cleanup();
      motionRef.current = null;
    };
  }, []);

  // Mobile action bar: visible after hero exits, hidden while #message >=30% visible or at footer.
  useEffect(() => {
    const hero = heroRef.current;
    const msg = messageSectionRef.current;
    const footer = document.querySelector("footer");
    if (!hero || typeof IntersectionObserver === "undefined") return;

    let heroOut = false;
    let msgVisible = false;
    let footerVisible = false;

    const update = () => {
      setShowMobileBar(heroOut && !msgVisible && !footerVisible);
    };

    const heroIo = new IntersectionObserver(
      (entries) => {
        heroOut = !entries[0].isIntersecting;
        update();
      },
      { threshold: 0 },
    );
    const msgIo = new IntersectionObserver(
      (entries) => {
        msgVisible = entries[0].isIntersecting;
        update();
      },
      { threshold: 0.3 },
    );
    const footerIo = footer
      ? new IntersectionObserver(
          (entries) => {
            footerVisible = entries[0].isIntersecting;
            update();
          },
          { threshold: 0.05 },
        )
      : null;

    heroIo.observe(hero);
    if (msg) msgIo.observe(msg);
    if (footer && footerIo) footerIo.observe(footer);

    return () => {
      heroIo.disconnect();
      msgIo.disconnect();
      footerIo?.disconnect();
    };
  }, []);

  function scrollToMessage() {
    motionRef.current?.finishMessageReveal();
    const el = messageSectionRef.current;
    scrollToEl(el, -80);
    window.setTimeout(
      () => {
        pulseFormCard(formCardRef.current);
        const firstChip = el?.querySelector<HTMLButtonElement>('[role="radio"]');
        firstChip?.focus({ preventScroll: true });
      },
      getMotionMode() === "reduced" ? 0 : 650,
    );
  }

  return (
    <div ref={rootRef} className="overflow-x-clip">
      <ContactHero
        ref={heroRef}
        phoneHref={phoneHref}
        onSendClick={scrollToMessage}
      />
      <ContactMessage
        ref={messageSectionRef}
        formCardRef={formCardRef}
        onFirstInteract={() => motionRef.current?.finishMessageReveal()}
      />
      <ContactDesks />
      <ContactVisit phoneHref={phoneHref} />
      <ContactNextSteps />
      <ContactExplore />
      <ContactMobileBar
        visible={showMobileBar}
        phoneHref={phoneHref}
        waHref={waHref}
        onMessageClick={scrollToMessage}
      />
    </div>
  );
}

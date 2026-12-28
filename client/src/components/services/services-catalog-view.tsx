"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getMotionMode } from "@/components/motion/motion-capabilities";
import {
  serviceGroupConfigs,
  type ServiceGroupKey,
} from "@/content/services";
import { ScrollTrigger } from "@/lib/gsap";

import { ServicesGroupBar } from "./group-bar";
import { ServicesGroupBlock } from "./group-block";

export function ServicesCatalogView() {
  const catalogRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<ServiceGroupKey | "all">("all");
  const [railProgress, setRailProgress] = useState(0);

  // Scroll-spy for active tab + proportional segmented rail progress
  useEffect(() => {
    const el = catalogRef.current;
    if (!el) return;

    const railTrigger = ScrollTrigger.create({
      trigger: el,
      start: "top 65%",
      end: "bottom 75%",
      onUpdate: (self) => {
        setRailProgress(self.progress);
      },
    });

    const spyTriggers = serviceGroupConfigs.map((group) =>
      ScrollTrigger.create({
        trigger: `#group-${group.key}`,
        start: "top 40%",
        end: "bottom 40%",
        onEnter: () => setActiveTab(group.key),
        onEnterBack: () => setActiveTab(group.key),
      }),
    );

    const topReset = ScrollTrigger.create({
      trigger: el,
      start: "top 42%",
      onLeaveBack: () => {
        setActiveTab("all");
        setRailProgress(0);
      },
    });

    return () => {
      railTrigger.kill();
      spyTriggers.forEach((t) => t.kill());
      topReset.kill();
    };
  }, []);

  // Support #hash deep links on mount
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const match = serviceGroupConfigs.find(
      (g) => g.key === hash || `group-${g.key}` === hash,
    );
    if (!match) return;
    const target = document.getElementById(`group-${match.key}`);
    if (!target) return;
    requestAnimationFrame(() => {
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top, behavior: "auto" });
      setActiveTab(match.key);
    });
  }, []);

  const handleSelectTab = useCallback((key: ServiceGroupKey | "all") => {
    setActiveTab(key);
    const reduced = getMotionMode() === "reduced";
    const targetId = key === "all" ? "services-catalog" : `group-${key}`;
    const target = document.getElementById(targetId);
    if (!target) return;
    const offset = key === "all" ? 72 : 88;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }, []);

  return (
    <div id="services-catalog" className="bg-[#F5F6F3] pb-14 lg:pb-16">
      <ServicesGroupBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        railProgress={railProgress}
      />

      <div
        ref={catalogRef}
        className="mx-auto flex max-w-[1328px] flex-col gap-11 px-5 pt-9 md:px-10 lg:gap-14 lg:px-14 lg:pt-12"
      >
        {serviceGroupConfigs.map((group, idx) => (
          <ServicesGroupBlock
            key={group.key}
            group={group}
            index={idx}
            total={serviceGroupConfigs.length}
          />
        ))}
      </div>
    </div>
  );
}

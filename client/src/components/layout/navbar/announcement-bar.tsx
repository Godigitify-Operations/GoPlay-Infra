"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LuChevronLeft, LuChevronRight, LuX } from "react-icons/lu";

import type { NavbarAnnouncement } from "@/content/navbar";

const STORAGE_KEY = "gp-ann-closed";

let cachedNowMs: number | null = null;
const noopSubscribe = () => () => {};

function getClientNowSnapshot(): number {
  if (cachedNowMs === null) {
    cachedNowMs = Date.now();
  }
  return cachedNowMs;
}

function getServerNowSnapshot(): number | null {
  return null;
}

type AnnouncementBarProps = {
  items: readonly NavbarAnnouncement[];
};

function isActiveNow(item: NavbarAnnouncement, nowMs: number | null): boolean {
  if (!item.startsAt && !item.endsAt) return true;
  if (nowMs === null) return true;
  if (item.startsAt && Date.parse(item.startsAt) > nowMs) return false;
  if (item.endsAt && Date.parse(item.endsAt) < nowMs) return false;
  return true;
}

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

function getSessionClosedSnapshot() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function AnnouncementBar({ items }: AnnouncementBarProps) {
  const nowMs = useSyncExternalStore(
    noopSubscribe,
    getClientNowSnapshot,
    getServerNowSnapshot,
  );
  const visibleItems = items.filter((item) => isActiveNow(item, nowMs));
  const storedClosed = useSyncExternalStore(
    () => () => {},
    getSessionClosedSnapshot,
    () => false,
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => true,
  );
  const tabHidden = useSyncExternalStore(
    subscribeVisibility,
    () => document.hidden,
    () => false,
  );

  const [closedOverride, setClosedOverride] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const closed = storedClosed || closedOverride;

  const canRotate =
    visibleItems.length > 1 && !paused && !tabHidden && !reducedMotion && !closed;

  useEffect(() => {
    if (!canRotate) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % visibleItems.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [canRotate, visibleItems.length]);

  if (closed || visibleItems.length === 0) return null;

  const current = visibleItems[index % visibleItems.length];
  const hasMultiple = visibleItems.length > 1;

  function step(dir: -1 | 1) {
    setIndex(
      (prev) => (prev + dir + visibleItems.length) % visibleItems.length,
    );
  }

  function handleClose() {
    setClosedOverride(true);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <div
      role="region"
      aria-label="Announcements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative flex h-[30px] items-center justify-center border-b border-[#E1E8F5] bg-[#EEF3FD] px-10 text-[#142438] lg:h-[32px]"
    >
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-center gap-3 lg:px-12">
        {hasMultiple && (
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous message"
            className="hidden size-7 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] transition-colors hover:bg-[#142438]/6 hover:text-[#142438] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0033B8] lg:inline-flex"
          >
            <LuChevronLeft aria-hidden className="size-3.5" />
          </button>
        )}

        <div
          aria-live="off"
          className="relative flex min-w-0 flex-1 items-center justify-center overflow-hidden lg:max-w-[680px]"
        >
          <p
            key={current.id}
            className="nav3-ann-in truncate text-center text-[12px] leading-none font-medium lg:text-[13px]"
          >
            <span className="lg:hidden">{current.shortText}</span>
            <span className="hidden lg:inline">{current.text}</span>{" "}
            <Link
              href={current.href}
              className="font-bold text-[#0033B8] underline underline-offset-2 transition-opacity hover:opacity-80 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
            >
              <span className="lg:hidden">{current.shortLinkLabel}</span>
              <span className="hidden lg:inline">{current.linkLabel}</span>
            </Link>
          </p>
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next message"
            className="hidden size-7 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] transition-colors hover:bg-[#142438]/6 hover:text-[#142438] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0033B8] lg:inline-flex"
          >
            <LuChevronRight aria-hidden className="size-3.5" />
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={handleClose}
        aria-label="Hide announcement"
        className="absolute right-1.5 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] transition-colors hover:bg-[#142438]/8 hover:text-[#142438] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0033B8] lg:right-3"
      >
        <LuX aria-hidden className="size-3.5" />
      </button>
    </div>
  );
}

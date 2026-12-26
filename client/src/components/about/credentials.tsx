"use client";

import { useRef, useState } from "react";
import {
  LuArrowRight,
  LuAward,
  LuFileText,
  LuFolder,
  LuShieldCheck,
} from "react-icons/lu";

import {
  credentials,
  credentialsMeta,
  paperPromises,
  type CredentialIconKey,
} from "@/content/about";
import { useReveal } from "@/lib/motion/use-reveal";
import { cn } from "@/lib/utils";

import { DocumentPaper } from "./document-paper";

const DESK_MAT_STYLE: React.CSSProperties = {
  backgroundColor: "#0B1626",
  backgroundImage: [
    "radial-gradient(ellipse 68% 54% at 62% 18%, rgba(255, 224, 150, 0.14) 0%, transparent 66%)",
    "linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
    "linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)",
  ].join(", "),
  backgroundSize: "100% 100%, 34px 34px, 34px 34px",
};

function CredentialIcon({
  icon,
  className = "h-5 w-5",
}: {
  icon: CredentialIconKey;
  className?: string;
}) {
  switch (icon) {
    case "shield":
      return <LuShieldCheck className={className} aria-hidden="true" />;
    case "doc":
      return <LuFileText className={className} aria-hidden="true" />;
    case "award":
      return <LuAward className={className} aria-hidden="true" />;
    case "folder":
      return <LuFolder className={className} aria-hidden="true" />;
  }
}

export function Credentials() {
  const isDev = process.env.NODE_ENV !== "production";
  const items = isDev
    ? credentials
    : credentials.filter((c) => Boolean(c.pdf));

  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [leavingIdx, setLeavingIdx] = useState<number | null>(null);
  const [stampCount, setStampCount] = useState(0);

  useReveal(sectionRef, {
    start: "top 80%",
    build: (tl, q) => {
      const pill = q('[data-cr="pill"]');
      const heading = q('[data-cr="heading"]');
      const recordStamp = q('[data-cr="record-stamp"]');
      const sub = q('[data-cr="sub"]');
      const rows = q('[data-cr="row"]');
      const desk = q('[data-cr="desk"]');
      const stack = q('[data-cr="stack"]');
      const promisesHead = q('[data-cr="promises-head"]');
      const promises = q('[data-cr="promise"]');

      if (pill.length) {
        tl.fromTo(
          pill,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
          0,
        );
      }
      if (heading.length) {
        tl.fromTo(
          heading,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" },
          0.12,
        );
      }
      if (sub.length) {
        tl.fromTo(
          sub,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
          0.25,
        );
      }
      if (desk.length) {
        tl.fromTo(
          desk,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
          0.25,
        );
      }
      if (stack.length) {
        tl.fromTo(
          stack,
          { y: -56, rotation: -6, opacity: 0 },
          {
            y: 0,
            rotation: 0,
            opacity: 1,
            duration: 0.72,
            ease: "power3.out",
          },
          0.42,
        );
      }
      if (rows.length) {
        tl.fromTo(
          rows,
          { x: -20, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: "power3.out",
          },
          0.48,
        );
      }
      if (recordStamp.length) {
        tl.fromTo(
          recordStamp,
          { scale: 2.3, rotation: -18, opacity: 0 },
          {
            scale: 1,
            rotation: -12,
            opacity: 1,
            duration: 0.55,
            ease: "back.out(1.9)",
          },
          0.9,
        );
      }
      if (promisesHead.length) {
        tl.fromTo(
          promisesHead,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" },
          1.05,
        );
      }
      if (promises.length) {
        tl.fromTo(
          promises,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.08,
            ease: "power3.out",
          },
          1.15,
        );
      }
    },
  });

  // Production honesty rule: never ship SAMPLE papers if zero PDFs are configured.
  if (items.length === 0) return null;

  const total = items.length;
  const safeActive = activeIdx % total;
  const activeItem = items[safeActive];

  const selectItem = (nextIdx: number) => {
    const normalized = (nextIdx + total) % total;
    if (normalized === safeActive) return;
    setLeavingIdx(safeActive);
    setActiveIdx(normalized);
    setStampCount((c) => c + 1);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = (idx + 1) % total;
      tabRefs.current[next]?.focus();
      selectItem(next);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (idx - 1 + total) % total;
      tabRefs.current[prev]?.focus();
      selectItem(prev);
    } else if (e.key === "Home") {
      e.preventDefault();
      tabRefs.current[0]?.focus();
      selectItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      const last = total - 1;
      tabRefs.current[last]?.focus();
      selectItem(last);
    }
  };

  const getPaperPos = (idx: number): 0 | 1 | 2 | 3 | 4 => {
    if (idx === leavingIdx && idx !== safeActive) return 4;
    const rel = (idx - safeActive + total) % total;
    if (rel === 0) return 0;
    if (rel === 1) return 1;
    if (rel === 2) return 2;
    return 3;
  };

  const activeStatus = activeItem.validUntil
    ? `Valid until ${activeItem.validUntil}`
    : activeItem.pdf
      ? "Verified"
      : activeItem.placeholderStatus;

  const progressPct = ((safeActive + 1) / total) * 100;

  return (
    <section
      ref={sectionRef}
      id="credentials"
      data-section="07"
      data-name="Credentials"
      data-theme="light"
      data-thread="07"
      data-reveal-section
      aria-labelledby="about-credentials-heading"
      className="overflow-x-clip bg-[#F3F4F1] py-10 lg:py-12"
    >
      <div className="mx-auto max-w-[1328px] px-5 md:px-10 lg:px-14">
        {/* Top grid: left list + right document desk */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_470px] lg:items-center lg:gap-10 xl:grid-cols-[1fr_520px]">
          {/* Left column */}
          <div>
            <p
              data-cr="pill"
              className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-[12px] font-bold tracking-[0.06em] text-[#142438] shadow-xs"
            >
              <span className="inline-flex h-5 items-center rounded-full bg-[#1B9800] px-2 text-[10.5px] font-extrabold text-white">
                {credentialsMeta.number}
              </span>
              <span>{credentialsMeta.eyebrow}</span>
            </p>

            <h2
              id="about-credentials-heading"
              data-cr="heading"
              className="mt-3 text-[32px] leading-[1.06] font-extrabold tracking-[-0.035em] text-[#142438] sm:text-[38px] lg:text-[44px]"
            >
              <span className="block">{credentialsMeta.line1}</span>
              <span className="mt-1 inline-flex flex-wrap items-center gap-3">
                <span className="text-[#0033B8]">
                  {credentialsMeta.line2}
                </span>
                {/* Green ON RECORD stamp thump */}
                <span
                  data-cr="record-stamp"
                  data-thread-anchor="07"
                  aria-hidden="true"
                  className="inline-flex size-[56px] -rotate-12 flex-col items-center justify-center rounded-full border-[2.5px] border-[#1B9800] bg-[#E8F5E3]/70 text-center text-[#1B9800] outline-1 -outline-offset-[4px] outline-[#1B9800]/60 sm:size-[62px] lg:size-[66px]"
                >
                  <span className="text-[9px] leading-tight font-extrabold tracking-[0.08em] uppercase sm:text-[10.5px]">
                    {credentialsMeta.stampTop}
                  </span>
                  <span className="text-[10px] leading-tight font-black tracking-[0.06em] uppercase sm:text-[11.5px]">
                    {credentialsMeta.stampBottom}
                  </span>
                </span>
              </span>
            </h2>

            <p
              data-cr="sub"
              className="mt-3 max-w-[460px] text-[15px] leading-[1.55] text-[#4A5B70] lg:text-[16px]"
            >
              {credentialsMeta.sub}
            </p>

            {/* Mobile/Tablet desk sits above list */}
            <div className="mt-6 lg:hidden">
              <DeskPanel
                items={items}
                activeIdx={safeActive}
                activeItem={activeItem}
                activeStatus={activeStatus}
                stampCount={stampCount}
                getPaperPos={getPaperPos}
                compact
              />
            </div>

            {/* Vertical tablist */}
            <div
              role="tablist"
              aria-orientation="vertical"
              aria-label="GoPlay credentials and documents"
              className="mt-6 flex flex-col divide-y divide-[#E2E6E1] lg:mt-7"
            >
              {items.map((item, idx) => {
                const isActive = idx === safeActive;
                const statusText = item.validUntil
                  ? `Valid until ${item.validUntil}`
                  : item.pdf
                    ? "Verified"
                    : item.placeholderStatus;
                const isVerified = Boolean(item.pdf || item.validUntil);

                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    data-cr="row"
                    id={`cred-tab-${item.id}`}
                    aria-selected={isActive}
                    aria-controls={`cred-panel-${item.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectItem(idx)}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") selectItem(idx);
                    }}
                    onFocus={() => selectItem(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={cn(
                      "group relative flex w-full cursor-pointer items-center gap-3.5 overflow-hidden px-3 py-3.5 text-left transition-[background-color,box-shadow,border-radius] duration-250 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] sm:px-4",
                      isActive
                        ? "rounded-[18px] bg-white shadow-[0_14px_32px_-16px_rgba(20,36,56,0.22)]"
                        : "hover:bg-white/60",
                    )}
                  >
                    {/* Yellow left active bar */}
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-3 left-0 w-[4px] rounded-r-full bg-[#FFCC0D]"
                      />
                    ) : null}

                    {/* Icon tile */}
                    <span
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-[13px] transition-colors sm:size-12",
                        isActive
                          ? "bg-[#0033B8] text-[#FFCC0D]"
                          : "bg-[#E9ECE8] text-[#5B6573] group-hover:text-[#142438]",
                      )}
                    >
                      <CredentialIcon icon={item.icon} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-[10.5px] font-bold tracking-[0.1em] text-[#7A8899] uppercase">
                        {item.kind}
                      </span>
                      <span className="mt-0.5 block text-[16.5px] leading-snug font-extrabold text-[#142438] sm:text-[18.5px]">
                        {item.name}
                      </span>
                      {isActive ? (
                        <span className="mt-1 block text-[13px] leading-[1.45] text-[#4A5B70]">
                          {item.line}
                        </span>
                      ) : null}
                    </span>

                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap",
                        isVerified
                          ? "bg-[#E8F5E3] text-[#167D00]"
                          : "bg-[#FEF3C7] text-[#92400E]",
                      )}
                    >
                      {statusText}
                    </span>

                    <LuArrowRight
                      aria-hidden="true"
                      className={cn(
                        "hidden h-4 w-4 shrink-0 transition-transform sm:block",
                        isActive
                          ? "translate-x-0.5 text-[#0033B8]"
                          : "text-[#94A3B8]",
                      )}
                    />
                  </button>
                );
              })}
            </div>

            {/* Thin progress bar + placeholder note */}
            <div className="mt-5 flex items-center gap-4">
              <div className="h-[3px] w-24 overflow-hidden rounded-full bg-[#DCE1DC]">
                <span
                  className="block h-full bg-[#0033B8] transition-[width] duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              {items.some((i) => !i.pdf) ? (
                <p className="text-[12px] text-[#7A8899]">
                  {credentialsMeta.placeholderNote}
                </p>
              ) : null}
            </div>
          </div>

          {/* Right desktop desk */}
          <div className="hidden lg:block">
            <DeskPanel
              items={items}
              activeIdx={safeActive}
              activeItem={activeItem}
              activeStatus={activeStatus}
              stampCount={stampCount}
              getPaperPos={getPaperPos}
            />
          </div>
        </div>

        {/* Promise strip */}
        <div className="mt-8 lg:mt-10">
          <p
            data-cr="promises-head"
            className="text-[11.5px] font-bold tracking-[0.14em] text-[#1B9800] uppercase"
          >
            {credentialsMeta.promisesEyebrow}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {paperPromises.map((promise) => (
              <div
                key={promise.title}
                data-cr="promise"
                className="flex items-start gap-4 rounded-[20px] bg-white p-5 shadow-[0_12px_28px_-18px_rgba(20,36,56,0.18)]"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-[#EEF3FF] text-[#0033B8]">
                  <CredentialIcon icon={promise.icon} />
                </span>
                <div>
                  <h3 className="text-[17px] leading-snug font-extrabold text-[#142438]">
                    {promise.title}
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-[1.5] text-[#4A5B70]">
                    {promise.line}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

type DeskPanelProps = {
  items: readonly (typeof credentials)[number][];
  activeIdx: number;
  activeItem: (typeof credentials)[number];
  activeStatus: string;
  stampCount: number;
  getPaperPos: (idx: number) => 0 | 1 | 2 | 3 | 4;
  compact?: boolean;
};

function DeskPanel({
  items,
  activeIdx,
  activeItem,
  activeStatus,
  stampCount,
  getPaperPos,
  compact = false,
}: DeskPanelProps) {
  return (
    <div
      data-cr="desk"
      role="tabpanel"
      id={compact ? undefined : `cred-panel-${activeItem.id}`}
      aria-labelledby={compact ? undefined : `cred-tab-${activeItem.id}`}
      aria-live="polite"
      style={DESK_MAT_STYLE}
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-[26px] bg-[#0B1626] p-5 shadow-[0_30px_60px_-24px_rgba(11,22,38,0.45)] lg:rounded-[30px] lg:p-6",
        compact ? "h-[430px] sm:h-[480px]" : "h-[540px]",
      )}
    >
      <span className="sr-only">
        {activeItem.name}, {activeStatus}
      </span>

      {/* Paper stack */}
      <div
        data-cr="stack"
        className="relative flex-1"
      >
        {items.map((item, idx) => (
          <DocumentPaper
            key={`${item.id}-${compact ? "m" : "d"}`}
            item={item}
            pos={getPaperPos(idx)}
            stampKey={`${item.id}-${stampCount}`}
            showStamp={!compact || idx === activeIdx}
          />
        ))}
      </div>

      {/* Desk footer */}
      <div className="relative z-50 flex items-center justify-between gap-3 pt-3">
        <p className="text-[12.5px] font-semibold text-[#C9D6E3] tabular-nums sm:text-[13px]">
          {activeIdx + 1} / {items.length} &middot; {activeItem.name}
        </p>

        {activeItem.pdf ? (
          <a
            href={activeItem.pdf}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[12px] bg-[#FFCC0D] px-4 text-[13.5px] font-bold text-[#142438] transition-colors hover:bg-[#F2C000] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white sm:h-11 sm:px-5"
          >
            <span>View PDF</span>
            <LuArrowRight
              aria-hidden="true"
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            />
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-[12px] bg-[#FFCC0D] px-4 text-[13.5px] font-bold text-[#142438] opacity-90 sm:h-11 sm:px-5"
          >
            <span>View PDF</span>
            <LuArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  );
}

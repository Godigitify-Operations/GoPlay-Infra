"use client";

import { LuCheck } from "react-icons/lu";

import type { CredentialItem } from "@/content/about";
import { cn } from "@/lib/utils";

type DocumentPaperProps = {
  item: CredentialItem;
  pos: 0 | 1 | 2 | 3 | 4;
  stampKey: string;
  showStamp: boolean;
};

const POS_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "z-40 opacity-100 [transform:translate(0px,4px)_rotate(-1.5deg)_scale(1)]",
  1: "z-30 opacity-95 [transform:translate(22px,-8px)_rotate(4deg)_scale(0.96)]",
  2: "z-20 opacity-88 [transform:translate(-22px,-12px)_rotate(-5.5deg)_scale(0.93)]",
  3: "z-10 opacity-75 [transform:translate(8px,-16px)_rotate(2deg)_scale(0.9)]",
  4: "z-50 pointer-events-none opacity-0 [transform:translate(-520px,56px)_rotate(-18deg)_scale(0.96)]",
};

export function DocumentPaper({
  item,
  pos,
  stampKey,
  showStamp,
}: DocumentPaperProps) {
  const isFront = pos === 0;
  const isSample = !item.pdf && !item.thumb;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute top-1/2 left-1/2 -mt-[145px] -ml-[112px] h-[290px] w-[224px] overflow-hidden rounded-[6px] border border-[#DFD8C8] bg-[#FFFDF8] p-2 shadow-[0_24px_48px_-18px_rgba(0,0,0,0.65)] transition-[transform,opacity] duration-[820ms] ease-[cubic-bezier(0.65,0,0.25,1)] will-change-transform motion-reduce:!transition-none sm:-mt-[173px] sm:-ml-[133px] sm:h-[346px] sm:w-[266px] sm:p-2.5 lg:-mt-[198px] lg:-ml-[153px] lg:h-[396px] lg:w-[306px] lg:p-3",
        POS_CLASSES[pos],
      )}
    >
      {item.thumb ? (
        /* Real PDF page-1 thumbnail when supplied */
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={item.thumb}
          alt={`First page of the ${item.name} document`}
          loading="lazy"
          className="h-full w-full rounded-[3px] border border-[#E7E2D4] object-cover object-top"
        />
      ) : (
        /* Generic SAMPLE mock-up while GoPlay supplies real PDFs */
        <div className="relative flex h-full w-full flex-col justify-between rounded-[3px] border border-[#CFC6B2] p-3 sm:p-3.5 lg:p-4">
          {/* Inner double border */}
          <div className="pointer-events-none absolute inset-[5px] border border-[#E8E2D5]" />

          {/* Diagonal SAMPLE watermark */}
          {isSample ? (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
              <span className="-rotate-[26deg] text-[44px] font-black tracking-[0.22em] text-[#142438]/[0.06] uppercase sm:text-[58px]">
                Sample
              </span>
            </span>
          ) : null}

          <div className="relative z-10">
            {/* Top placeholder tag */}
            <span className="inline-flex rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[8.5px] font-bold tracking-[0.08em] text-[#92400E] uppercase sm:text-[9.5px]">
              Document to be added
            </span>

            {/* Issuer seal + kind */}
            <div className="mt-2 flex items-center justify-between gap-2 sm:mt-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-[#C8B994] text-center text-[6.5px] leading-tight font-bold tracking-[0.06em] text-[#8B7850] uppercase sm:size-11 sm:text-[7.5px]">
                Issuer
                <br />
                seal
              </span>
              <div className="text-right">
                <p className="text-[8.5px] font-bold tracking-[0.12em] text-[#5B6573] uppercase sm:text-[9.5px]">
                  {item.kind}
                </p>
                <p className="mt-0.5 text-[9px] text-[#8A95A3] sm:text-[10px]">
                  {item.issuer ?? "[Issuing body]"}
                </p>
              </div>
            </div>

            {/* Serif italic title */}
            <p className="mt-2.5 text-center font-serif text-[17px] leading-tight italic text-[#142438] sm:mt-3 sm:text-[20px] lg:text-[22px]">
              {item.docTitle}
            </p>
            <p className="mt-1 hidden text-center text-[9.5px] leading-[1.35] text-[#64748B] sm:block">
              This is to certify that the organisation named below meets the
              requirements stated on this document.
            </p>

            {/* Fields (mobile shows 3, desktop shows 5) */}
            <dl className="mt-2.5 divide-y divide-[#EDE8DC] border-t border-b border-[#EDE8DC] text-[9.5px] sm:mt-3 sm:text-[10.5px]">
              {item.fields.map(([label, val], idx) => (
                <div
                  key={label}
                  className={cn(
                    "flex items-center justify-between gap-2 py-1 sm:py-1.5",
                    idx >= 3 && "hidden sm:flex",
                  )}
                >
                  <dt className="text-[#7A8899]">{label}</dt>
                  <dd className="truncate font-bold text-[#142438]">{val}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Signature line */}
          <div className="relative z-10 flex items-end justify-between pt-2 text-[8.5px] text-[#7A8899] sm:text-[9.5px]">
            <div>
              <span className="mb-1 block h-px w-20 bg-[#94A3B8] sm:w-28" />
              <span>Authorised signatory</span>
            </div>
            <span>Page 1 of 1</span>
          </div>
        </div>
      )}

      {/* Green GoPlay VERIFIED stamp + ink pulse ring on front paper */}
      {isFront && showStamp ? (
        <div
          key={stampKey}
          className="pointer-events-none absolute right-3 bottom-3 z-30 flex size-[66px] items-center justify-center sm:right-4 sm:bottom-4 sm:size-[76px]"
        >
          <span className="about-ink-ring absolute inset-0 rounded-full border-2 border-[#1B9800]" />
          <div className="about-stamp-play flex h-full w-full flex-col items-center justify-center rounded-full border-[3px] border-[#1B9800] bg-[#FFFDF8]/88 text-center text-[#1B9800] shadow-xs outline-1 -outline-offset-[5px] outline-[#1B9800]/65">
            <span className="text-[7px] font-extrabold tracking-[0.14em] uppercase sm:text-[8px]">
              GoPlay
            </span>
            <span className="text-[12px] leading-none font-black tracking-[0.06em] uppercase sm:text-[14px]">
              Verified
            </span>
            <LuCheck
              className="mt-0.5 h-3 w-3 sm:h-3.5 sm:w-3.5"
              strokeWidth={3}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

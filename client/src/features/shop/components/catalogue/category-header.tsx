"use client";

import Image from "next/image";
import { useState } from "react";
import { LuArrowRight, LuCheck, LuX } from "react-icons/lu";

import type { ShopCategoryMeta } from "../../types";
import { DevTodoChip } from "./dev-todo-chip";

type CategoryHeaderProps = {
  meta: ShopCategoryMeta;
};

function DeskDrawing() {
  return (
    <svg
      viewBox="0 0 280 180"
      fill="none"
      aria-hidden="true"
      className="h-auto w-[210px] opacity-90"
    >
      <ellipse cx="140" cy="158" rx="96" ry="10" fill="rgba(0,0,0,0.16)" />
      <path
        d="M72 78L64 150M208 78L216 150"
        stroke="#A7D6B6"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect
        x="44"
        y="48"
        width="192"
        height="20"
        rx="6"
        fill="#E5B97E"
        stroke="#FFF4DF"
        strokeWidth="2"
      />
      <path
        d="M62 68V150M218 68V150M62 118H218"
        stroke="#D4E8DC"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect
        x="68"
        y="106"
        width="144"
        height="14"
        rx="4"
        fill="#D6A567"
        stroke="#FFF4DF"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function CategoryHeader({ meta }: CategoryHeaderProps) {
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const hasRightVisual = Boolean(meta.photo || meta.photoPending);

  return (
    <>
      <div className="relative overflow-hidden rounded-[22px] border border-[#DCE6F7] bg-[#EEF3FD]">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left text column */}
          <div className="relative z-10 flex flex-col justify-center p-5 sm:p-8 lg:px-10 lg:py-9">
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-[#0033B8] uppercase sm:text-[12px]">
              GoPlay Shop
            </p>
            <h1 className="mt-1.5 text-[32px] leading-[1.06] font-extrabold tracking-[-0.035em] text-[#142438] sm:text-[44px] lg:text-[52px]">
              {meta.title}
            </h1>
            <p className="mt-2.5 max-w-[540px] text-[14.5px] leading-[1.55] text-[#4A5B73] sm:text-[16.5px]">
              {meta.line}
            </p>

            {/* Checks + optional Size guide link (desktop/tablet prominent, concise on mobile) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-semibold text-[#142438]">
              {meta.checks.map((check) => (
                <span
                  key={check.label}
                  className="inline-flex items-center gap-1.5"
                >
                  <LuCheck
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[#1B9800]"
                    strokeWidth={2.6}
                  />
                  <span>
                    {check.label}
                    {check.todoLabel && (
                      <DevTodoChip label={check.todoLabel} />
                    )}
                  </span>
                </span>
              ))}

              {meta.showSizeGuideLink && (
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#0033B8] hover:underline"
                >
                  <span>Size guide</span>
                  <LuArrowRight aria-hidden className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right visual (hidden on small mobile per spec) */}
          {hasRightVisual && (
            <div className="relative hidden min-h-[220px] overflow-hidden lg:block">
              {meta.photo ? (
                <>
                  <Image
                    src={meta.photo}
                    alt={`${meta.title} collection`}
                    fill
                    priority
                    sizes="480px"
                    className="object-cover"
                  />
                  {/* Soft left-edge fade into #EEF3FD */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(90deg, #EEF3FD 0%, rgba(238,243,253,0.45) 28%, rgba(238,243,253,0) 64%)",
                    }}
                  />
                </>
              ) : (
                <div
                  className="relative flex h-full w-full flex-col items-center justify-center gap-2"
                  style={{
                    background:
                      "linear-gradient(90deg, #EEF3FD 0%, #E2F1E3 45%, #CBE6CE 100%)",
                  }}
                >
                  <DeskDrawing />
                  <span className="rounded-full border border-[#1B9800]/25 bg-white/80 px-3 py-1 text-[10px] font-extrabold tracking-[0.12em] text-[#146E00] uppercase">
                    Photo to come
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Size guide"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#142438]/55 p-4 backdrop-blur-xs"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-[400px] rounded-[20px] bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-extrabold text-[#142438]">
                Size guide <DevTodoChip label="TODO chart" />
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#F2F5F9]"
              >
                <LuX aria-hidden className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-[#4A5B73]">
              Final chest and length measurements for S–XXL and kids sizes
              (4–6 to 13–14) will be added once GoPlay confirms the garment
              chart.
            </p>
            <button
              type="button"
              onClick={() => setSizeGuideOpen(false)}
              className="mt-4 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-full bg-[#142438] text-[13.5px] font-bold text-white"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}

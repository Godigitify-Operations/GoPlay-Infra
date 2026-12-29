"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { LuArrowRight, LuChevronLeft, LuChevronRight } from "react-icons/lu";

import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import type { ShopProduct } from "../../types";
import { ShopItemCard } from "./shop-item-card";

const TRY_COLOURS = [
  { name: "Royal blue", hex: "#0033B8" },
  { name: "Match red", hex: "#E6222E" },
  { name: "Pitch green", hex: "#1B9800" },
  { name: "Deep navy", hex: "#142438" },
  { name: "White", hex: "#FFFFFF" },
] as const;

const TRY_NAMES = [
  { label: "Your name", number: "10" },
  { label: "Sharma", number: "07" },
  { label: "Priya", number: "18" },
  { label: "Khan", number: "23" },
] as const;

function ShirtPreview({
  colour,
  name,
  number,
}: {
  colour: string;
  name: string;
  number: string;
}) {
  const isLight = colour.toUpperCase() === "#FFFFFF";
  const ink = isLight ? "#142438" : "#FFFFFF";
  const stroke = isLight ? "#CBD5E1" : "rgba(255,255,255,0.2)";

  return (
    <svg
      viewBox="0 0 200 190"
      fill="none"
      aria-label={`Preview jersey in ${colour} with ${name} and number ${number}`}
      className="mx-auto h-auto w-[140px] drop-shadow-[0_14px_20px_rgba(11,22,38,0.3)] transition-transform duration-300 sm:w-[162px]"
    >
      <path
        d="M58 24L22 46L34 86L56 76V170C56 175 60 179 65 179H135C140 179 144 175 144 170V76L166 86L178 46L142 24L122 20C117 30 109 35 100 35C91 35 83 30 78 20L58 24Z"
        fill={colour}
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M78 20C83 30 91 35 100 35C109 35 117 30 122 20"
        stroke={stroke}
        strokeWidth="2.5"
      />
      <text
        x="100"
        y="74"
        textAnchor="middle"
        fill={ink}
        fontSize="12.5"
        fontWeight="800"
        letterSpacing="1.4"
        className="uppercase"
      >
        {name.toUpperCase()}
      </text>
      <text
        x="100"
        y="134"
        textAnchor="middle"
        fill={ink}
        fontSize="56"
        fontWeight="800"
        letterSpacing="-2"
      >
        {number}
      </text>
    </svg>
  );
}

type ShopPersonaliseProps = {
  products: readonly ShopProduct[];
};

export function ShopPersonalise({ products }: ShopPersonaliseProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const [colourHex, setColourHex] = useState<string>(TRY_COLOURS[0].hex);
  const [selectedName, setSelectedName] = useState<(typeof TRY_NAMES)[number]>(
    TRY_NAMES[0],
  );

  const customisable = products.filter((p) => p.customisable);

  function scrollRail(dir: -1 | 1) {
    railRef.current?.scrollBy({
      left: dir * 560,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }

  return (
    <section
      aria-labelledby="personalisation-heading"
      className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-14"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2
          id="personalisation-heading"
          className="text-[24px] leading-[1.15] font-extrabold tracking-[-0.03em] text-[#5A4FCF] sm:text-[32px]"
        >
          Personalisation.{" "}
          <span className="font-semibold text-[#8A96A5]">
            Names, numbers and engraving on every piece.
          </span>
        </h2>

        <div className="flex items-center gap-2">
          <Link
            href={`${routes.public.shopCategory("all")}?customisable=1`}
            className="inline-flex items-center gap-1 text-[13.5px] font-bold text-[#0033B8] hover:underline"
          >
            <span>See all</span>
            <LuArrowRight aria-hidden className="size-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Scroll left"
            className="hidden size-9 cursor-pointer items-center justify-center rounded-full border border-[#DCE3EA] bg-white text-[#142438] hover:bg-[#F5F7FA] lg:inline-flex"
          >
            <LuChevronLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Scroll right"
            className="hidden size-9 cursor-pointer items-center justify-center rounded-full border border-[#DCE3EA] bg-white text-[#142438] hover:bg-[#F5F7FA] lg:inline-flex"
          >
            <LuChevronRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        className="mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex w-[248px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-br from-[#3F33A8] via-[#4F43C2] to-[#2F2486] p-5 text-white shadow-[0_18px_38px_-22px_rgba(63,51,168,0.55)] sm:w-[272px]">
          <div>
            <p className="text-[10.5px] font-extrabold tracking-[0.14em] text-[#FFCC0D] uppercase">
              Try it
            </p>
            <h3 className="mt-1.5 text-[23px] leading-[1.1] font-extrabold tracking-[-0.025em]">
              Put a name
              <br />
              on the back.
            </h3>
          </div>

          <div className="my-4">
            <ShirtPreview
              colour={colourHex}
              name={selectedName.label}
              number={selectedName.number}
            />
          </div>

          <div>
            <div
              role="group"
              aria-label="Choose jersey colour"
              className="flex items-center gap-2"
            >
              {TRY_COLOURS.map((c) => {
                const active = c.hex === colourHex;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    aria-label={c.name}
                    aria-pressed={active}
                    onClick={() => setColourHex(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    className={cn(
                      "size-6 cursor-pointer rounded-full transition-transform",
                      active
                        ? "scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#3F33A8]"
                        : "ring-1 ring-white/40 hover:scale-105",
                    )}
                  />
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Choose sample name"
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {TRY_NAMES.map((item) => {
                const active = item.label === selectedName.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedName(item)}
                    className={cn(
                      "cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-bold transition-colors",
                      active
                        ? "bg-white text-[#2F2486]"
                        : "bg-white/15 text-white hover:bg-white/25",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <Link
              href={`${routes.public.shopCategory("t-shirts")}?customisable=1`}
              className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-white hover:text-[#FFCC0D]"
            >
              <span>Personalise a jersey</span>
              <LuArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>
        </div>

        {customisable.map((product) => (
          <div
            key={product.id}
            className="w-[228px] shrink-0 snap-start sm:w-[264px]"
          >
            <ShopItemCard product={product} compact className="h-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

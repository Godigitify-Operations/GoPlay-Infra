"use client";

import Image from "next/image";

import { cn } from "@/lib/utils";

type BentoCardProps = {
  children: React.ReactNode;
  className?: string;
  bgImage?: string;
  variant?: "light" | "blue" | "map";
  dataHandoff?: string;
};

export function BentoCard({
  children,
  className,
  bgImage,
  variant = "light",
  dataHandoff,
}: BentoCardProps) {
  const isBlue = variant === "blue";
  const isMap = variant === "map";

  return (
    <article
      data-card
      data-handoff={dataHandoff}
      className={cn(
        "relative flex flex-col overflow-hidden rounded-[22px] p-5 shadow-[0_1px_2px_rgba(20,36,56,0.04)] will-change-transform md:rounded-[24px] md:p-5",
        isBlue
          ? "bg-[#0033B8] text-white"
          : isMap
            ? "border border-[#DDE6EB] bg-gradient-to-b from-white to-[#F7FBF5] text-[#142438]"
            : "border border-[#DDE6EB] bg-white text-[#142438]",
        className,
      )}
    >
      {/* Faded decorative background photo + parallax wrapper */}
      {bgImage && (
        <div
          data-card-bg
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-6 inset-x-0 overflow-hidden"
        >
          <Image
            src={bgImage}
            alt=""
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 25vw, 100vw"
            className={cn(
              "object-cover object-right will-change-transform",
              isBlue ? "opacity-35 mix-blend-luminosity" : "opacity-100",
            )}
          />
        </div>
      )}

      {/* Contrast overlay so text side always stays AA crisp */}
      {bgImage && !isBlue && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, #ffffff 38%, rgba(255,255,255,0.9) 66%, rgba(255,255,255,0.68) 100%)",
          }}
        />
      )}
      {bgImage && isBlue && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(160deg, rgba(0,51,184,0.92), rgba(0,51,184,0.72))",
          }}
        />
      )}

      {/* Light sweep overlay triggered on desktop hover */}
      <div
        data-sweep
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[40%] -skew-x-[20deg]"
        style={{
          transform: "translateX(-140%) skewX(-20deg)",
          background: isBlue
            ? "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)"
            : "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)",
        }}
      />

      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </article>
  );
}

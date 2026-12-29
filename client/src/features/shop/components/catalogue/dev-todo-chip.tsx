"use client";

/** Yellow TODO pill rendered in local dev only — never ships to production. */
export function DevTodoChip({ label = "TODO" }: { label?: string }) {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <span className="ml-1 inline-flex shrink-0 items-center rounded bg-[#FFF3C4] px-1.5 py-0.5 align-middle text-[9.5px] leading-none font-extrabold tracking-[0.04em] text-[#6B4F00] uppercase">
      {label}
    </span>
  );
}

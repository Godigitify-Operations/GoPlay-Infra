"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-6 text-center font-sans text-[#142438]">
        <h1 className="text-[28px] font-bold tracking-[-0.02em] md:text-[36px]">
          Something went wrong
        </h1>
        <p className="mt-3 max-w-[420px] text-[16px] leading-[1.5] text-[#4A5B73]">
          We could not load this page right now. Please try again or return to
          the home page.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#0033B8] px-6 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#002899]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[#DDE2DC] bg-white px-6 text-[14.5px] font-semibold text-[#142438] transition-colors hover:bg-[#FAFBF9]"
          >
            Go home
          </Link>
        </div>
      </body>
    </html>
  );
}

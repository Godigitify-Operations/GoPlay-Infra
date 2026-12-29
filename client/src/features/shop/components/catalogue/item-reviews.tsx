"use client";

import Link from "next/link";
import { useState } from "react";
import { LuBadgeCheck, LuStar } from "react-icons/lu";

import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import type { ShopReview } from "../../types";

type ItemReviewsProps = {
  reviews: readonly ShopReview[];
  productLabel: string;
};

export function ItemReviews({ reviews, productLabel }: ItemReviewsProps) {
  const [sortBy, setSortBy] = useState<"newest" | "highest" | "lowest">(
    "newest",
  );
  const [shown, setShown] = useState(5);

  const count = reviews.length;

  if (count === 0) {
    return (
      <section
        id="reviews"
        aria-labelledby="reviews-heading"
        className="scroll-mt-[140px]"
      >
        <h2
          id="reviews-heading"
          className="text-[24px] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
        >
          Reviews.{" "}
          <span className="font-semibold text-[#8A96A5]">
            From verified buyers only.
          </span>
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
          {/* Summary card with 5 zero bars */}
          <div className="rounded-[20px] border border-[#E6ECF2] bg-white p-5">
            <p className="text-[14px] font-bold text-[#142438]">
              No ratings yet
            </p>
            <div className="mt-1.5 flex items-center gap-1" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <LuStar key={n} className="size-4 text-[#CBD5E1]" />
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              {[5, 4, 3, 2, 1].map((star) => (
                <div key={star} className="flex items-center gap-2.5 text-[12px]">
                  <span className="w-7 font-bold text-[#4A5B73] tabular-nums">
                    {star} ★
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EEF2F6]" />
                  <span className="w-4 text-right font-semibold text-[#8A96A5] tabular-nums">
                    0
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Honest empty-state card */}
          <div className="flex flex-col items-center justify-center rounded-[20px] border border-[#E6ECF2] bg-[#F8FAFC] px-6 py-10 text-center">
            <p className="text-[18px] font-extrabold text-[#142438]">
              No reviews yet
            </p>
            <p className="mt-2 max-w-[440px] text-[14px] leading-relaxed text-[#4A5B73]">
              Only people who bought this {productLabel.toLowerCase()} can
              review it, after it is delivered. Every review is checked before
              it shows here.
            </p>
            <p className="mt-3 text-[13.5px] font-medium text-[#4A5B73]">
              Bought it? Open{" "}
              <Link
                href={routes.public.account}
                className="font-bold text-[#0033B8] hover:underline"
              >
                My orders
              </Link>{" "}
              to write one.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const avg =
    reviews.reduce((sum, r) => sum + r.rating, 0) / Math.max(count, 1);

  const sorted = [...reviews].sort((a, b) => {
    if (sortBy === "highest") return b.rating - a.rating;
    if (sortBy === "lowest") return a.rating - b.rating;
    return Date.parse(b.date) - Date.parse(a.date);
  });

  const visible = sorted.slice(0, shown);

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-[140px]"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2
          id="reviews-heading"
          className="text-[24px] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
        >
          Reviews.{" "}
          <span className="font-semibold text-[#8A96A5]">
            From verified buyers only.
          </span>
        </h2>

        <select
          aria-label="Sort reviews"
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "newest" | "highest" | "lowest")
          }
          className="h-9 rounded-full border border-[#DCE3EA] bg-white px-3.5 text-[13px] font-bold text-[#142438]"
        >
          <option value="newest">Newest</option>
          <option value="highest">Highest</option>
          <option value="lowest">Lowest</option>
        </select>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr]">
        <div className="h-fit rounded-[20px] border border-[#E6ECF2] bg-white p-5">
          <div className="flex items-baseline gap-2">
            <span className="text-[36px] font-extrabold text-[#142438] tabular-nums">
              {avg.toFixed(1)}
            </span>
            <span className="text-[13px] text-[#64748B]">
              ({count} {count === 1 ? "review" : "reviews"})
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const starCount = reviews.filter((r) => r.rating === star).length;
              const pct = Math.round((starCount / count) * 100);
              return (
                <div key={star} className="flex items-center gap-2.5 text-[12px]">
                  <span className="w-7 font-bold text-[#4A5B73] tabular-nums">
                    {star} ★
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EEF2F6]">
                    <div
                      className="h-full rounded-full bg-[#D99A00]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-5 text-right font-semibold text-[#64748B] tabular-nums">
                    {starCount}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {visible.map((rev) => (
            <article
              key={rev.id}
              className="rounded-[18px] border border-[#E6ECF2] bg-white p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <LuStar
                      key={n}
                      className={cn(
                        "size-4",
                        n <= rev.rating
                          ? "fill-[#D99A00] text-[#D99A00]"
                          : "text-[#CBD5E1]",
                      )}
                    />
                  ))}
                </div>
                <span className="text-[12px] text-[#8A96A5]">{rev.date}</span>
              </div>
              <h3 className="mt-2 text-[15.5px] font-bold text-[#142438]">
                {rev.title}
              </h3>
              <p className="mt-1 text-[14px] leading-relaxed text-[#4A5B73]">
                {rev.text}
              </p>
              <div className="mt-3 flex items-center gap-2 text-[12.5px] text-[#64748B]">
                <span className="font-bold text-[#142438]">
                  {rev.authorName}
                </span>
                <span>· {rev.city}</span>
                {rev.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5E3] px-2 py-0.5 text-[11px] font-bold text-[#146E00]">
                    <LuBadgeCheck aria-hidden className="size-3" />
                    Verified buyer
                  </span>
                )}
              </div>
            </article>
          ))}

          {shown < count && (
            <button
              type="button"
              onClick={() => setShown((s) => s + 5)}
              className="mt-2 self-start rounded-full border border-[#DCE3EA] bg-white px-5 py-2 text-[13.5px] font-bold text-[#142438] hover:border-[#142438]"
            >
              Show more
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

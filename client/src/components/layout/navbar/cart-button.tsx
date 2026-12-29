"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LuShoppingBag } from "react-icons/lu";

import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

type CartButtonProps = {
  count?: number;
  className?: string;
};

export function CartButton({ count = 0, className }: CartButtonProps) {
  const prevRef = useRef(count);
  const [popKey, setPopKey] = useState(0);

  useEffect(() => {
    if (count > prevRef.current) {
      setPopKey((k) => k + 1);
    }
    prevRef.current = count;
  }, [count]);

  const badgeLabel = count > 9 ? "9+" : String(count);
  const ariaLabel =
    count === 0
      ? "Cart, empty"
      : count === 1
        ? "Cart, 1 item"
        : `Cart, ${count} items`;

  return (
    <Link
      href={routes.public.cart}
      aria-label={ariaLabel}
      className={cn(
        "relative inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[#142438] transition-colors hover:bg-[#F2F5F9] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0033B8]",
        className,
      )}
    >
      <LuShoppingBag aria-hidden className="size-[19px] stroke-[1.8]" />
      {count > 0 && (
        <span
          key={popKey}
          aria-hidden="true"
          className={cn(
            "absolute top-1 right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-white bg-[#E6222E] px-1 text-[9.5px] leading-none font-bold text-white tabular-nums",
            popKey > 0 && "nav3-badge-pop",
          )}
        >
          {badgeLabel}
        </span>
      )}
    </Link>
  );
}

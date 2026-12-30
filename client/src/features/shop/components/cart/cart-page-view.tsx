"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { LuArrowRight, LuLock } from "react-icons/lu";

import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import {
  moveSavedToCart,
  readSavedPincode,
  removeCartItem,
  removeSavedItem,
  restoreCartItem,
  saveItemForLater,
  savePincode,
  updateCartItemQty,
  useCartItems,
  useSavedItems,
} from "../../cart-store";
import {
  setStoredCouponCode,
  useCheckoutHydrated,
  useCheckoutState,
} from "../../checkout-store";
import type { CartEntry, PublicCoupon, ShopProduct } from "../../types";
import { ShopItemCard } from "../catalogue/shop-item-card";
import { CartItems } from "./cart-items";
import { CartSummary } from "./cart-summary";

const STEPS = [
  { num: 1, label: "Cart" },
  { num: 2, label: "Log in" },
  { num: 3, label: "Address" },
  { num: 4, label: "Payment" },
] as const;

const EMPTY_CATEGORY_CARDS = [
  {
    label: "T-shirts",
    href: routes.public.shopCategory("t-shirts"),
    image: "/images/photos/football-five-a-side.webp",
    alt: "Five-a-side football match on a floodlit turf",
  },
  {
    label: "Trophies",
    href: routes.public.shopCategory("trophies"),
    image: "/images/photos/trophies-silver.webp",
    alt: "Two silver trophy cups on a shelf",
  },
  {
    label: "Furniture",
    href: routes.public.shopCategory("furniture"),
    image: "/images/photos/classroom-blue.webp",
    alt: "Classroom with blue desks and chairs",
  },
] as const;

function EmptyCartIllustration() {
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      aria-hidden="true"
      className="cart-empty-drop mx-auto h-auto w-[148px]"
    >
      {/* Yellow tee peeking out of cart */}
      <path
        d="M72 22L50 35L58 56L70 50V82H122V50L134 56L142 35L120 22L108 19C105 26 101 30 96 30C91 30 87 26 84 19L72 22Z"
        fill="#FFCC0D"
        stroke="#142438"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Cart basket & handle */}
      <path
        d="M24 38H44L56 96H136L148 54H50"
        stroke="#142438"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="rgba(238,243,253,0.7)"
      />
      <circle cx="70" cy="112" r="8" fill="#142438" />
      <circle cx="124" cy="112" r="8" fill="#142438" />
    </svg>
  );
}

type CartPageViewProps = {
  recommended: readonly ShopProduct[];
  publicCoupons: readonly PublicCoupon[];
};

export function CartPageView({
  recommended,
  publicCoupons,
}: CartPageViewProps) {
  const router = useRouter();
  const hydrated = useCheckoutHydrated();
  const items = useCartItems();
  const savedItems = useSavedItems();
  const checkoutState = useCheckoutState();

  // PRD S2 & public-ui.md §2: /cart requires customer login.
  useEffect(() => {
    if (!hydrated) return;
    if (!checkoutState.user) {
      router.replace(
        `${routes.public.login}?next=${encodeURIComponent(routes.public.cart)}`,
      );
    }
  }, [hydrated, checkoutState.user, router]);

  const [pincode, setPincode] = useState("");
  const couponCode = checkoutState.appliedCouponCode;
  const setCouponCode = (next: string | null) => setStoredCouponCode(next);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponShake, setCouponShake] = useState(false);

  const [undoState, setUndoState] = useState<{
    message: string;
    entry: CartEntry;
    index: number;
    kind: "remove" | "save";
  } | null>(null);
  const undoTimerRef = useRef<number>(0);

  useEffect(() => {
    const saved = readSavedPincode();
    if (saved) requestAnimationFrame(() => setPincode(saved));
    return () => window.clearTimeout(undoTimerRef.current);
  }, []);

  // Mock delivery check: pincodes starting with "999" simulate non-deliverable.
  const pincodeDeliverable = !pincode || !pincode.startsWith("999");

  const { totalQty, itemsMrp, subtotal, mrpDiscount, hasPersonalised } =
    useMemo(() => {
      let qty = 0;
      let mrpSum = 0;
      let subSum = 0;
      let pers = false;
      for (const item of items) {
        qty += item.quantity;
        const unitMrp =
          typeof item.mrp === "number" && item.mrp > item.price
            ? item.mrp
            : item.price;
        mrpSum += unitMrp * item.quantity;
        subSum += item.price * item.quantity;
        if (item.personalisationRows?.length || item.engravingText) {
          pers = true;
        }
      }
      return {
        totalQty: qty,
        itemsMrp: mrpSum,
        subtotal: subSum,
        mrpDiscount: Math.max(0, mrpSum - subSum),
        hasPersonalised: pers,
      };
    }, [items]);

  // Re-evaluate applied coupon against live subtotal (mock server rule).
  const appliedCoupon = useMemo(() => {
    if (!couponCode) return null;
    const found = publicCoupons.find((c) => c.code === couponCode);
    if (!found || subtotal < found.minTotalPaise) return null;
    return {
      code: found.code,
      amount: Math.round((subtotal * found.percentOff) / 100),
    };
  }, [couponCode, publicCoupons, subtotal]);

  const finalTotal = Math.max(0, subtotal - (appliedCoupon?.amount ?? 0));

  let checkoutBlockReason: string | null = null;
  if (pincode && !pincodeDeliverable) {
    checkoutBlockReason = `We don't deliver to ${pincode} yet. Change pincode to continue.`;
  } else if (items.some((i) => i.problem?.type === "out_of_stock")) {
    checkoutBlockReason =
      "Remove or save out-of-stock items to continue to checkout.";
  } else if (items.some((i) => i.problem?.type === "not_sold")) {
    checkoutBlockReason = "Remove discontinued items to continue to checkout.";
  } else if (items.some((i) => i.problem?.type === "price_changed")) {
    checkoutBlockReason =
      "Review the updated prices in your cart to continue.";
  }

  function showUndo(next: NonNullable<typeof undoState>) {
    setUndoState(next);
    window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoState(null), 6000);
  }

  function handleRemove(lineId: string) {
    const { removed, index } = removeCartItem(lineId);
    if (removed) {
      showUndo({
        message: `Removed ${removed.name}.`,
        entry: removed,
        index,
        kind: "remove",
      });
    }
  }

  function handleSaveForLater(lineId: string) {
    const { moved, index } = saveItemForLater(lineId);
    if (moved) {
      showUndo({
        message: `Saved ${moved.name} for later.`,
        entry: moved,
        index,
        kind: "save",
      });
    }
  }

  function handleUndo() {
    if (!undoState) return;
    window.clearTimeout(undoTimerRef.current);
    if (undoState.kind === "save") {
      const id = undoState.entry.id;
      if (id) removeSavedItem(id);
    }
    restoreCartItem(undoState.entry, undoState.index);
    setUndoState(null);
  }

  function handleApplyCoupon(code: string) {
    setCouponError(null);
    if (!code) {
      setCouponError("Enter a coupon code.");
      return;
    }
    const found = publicCoupons.find((c) => c.code === code);
    if (!found) {
      setCouponError("That code isn't valid for these items.");
      setCouponShake(false);
      requestAnimationFrame(() => {
        setCouponShake(true);
        window.setTimeout(() => setCouponShake(false), 320);
      });
      return;
    }
    if (subtotal < found.minTotalPaise) {
      setCouponError(
        `Add ${formatInr(found.minTotalPaise - subtotal)} more to use ${found.code}.`,
      );
      setCouponShake(false);
      requestAnimationFrame(() => {
        setCouponShake(true);
        window.setTimeout(() => setCouponShake(false), 320);
      });
      return;
    }
    setCouponCode(found.code);
  }

  const isEmpty = items.length === 0;

  if (!hydrated || !checkoutState.user) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-20 text-center text-[14px] text-[#64748B]">
        Checking your cart…
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] pb-24 lg:pb-20">
      <div className="mx-auto max-w-[1440px] px-3 pt-6 sm:px-4 lg:px-14 lg:pt-8">
        {/* Heading + Steps bar */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="text-[30px] leading-none font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[38px]">
              Your cart
            </h1>
            <span className="text-[14.5px] font-semibold text-[#64748B] tabular-nums">
              {totalQty} {totalQty === 1 ? "item" : "items"}
            </span>
          </div>

          <ol
            aria-label="Checkout progress"
            className="flex items-center gap-2 text-[13px] font-semibold"
          >
            {STEPS.map((step, idx) => {
              const active = step.num === 1;
              return (
                <li key={step.num} className="flex items-center gap-2">
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="h-px w-4 bg-[#CBD5E1] sm:w-6"
                    />
                  )}
                  <span
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "inline-flex items-center gap-1.5",
                      active ? "text-[#142438]" : "text-[#8A96A5]",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-[11.5px] font-extrabold tabular-nums",
                        active
                          ? "bg-[#142438] text-white"
                          : "bg-[#E6ECF2] text-[#64748B]",
                      )}
                    >
                      {step.num}
                    </span>
                    <span className={cn(!active && "hidden sm:inline")}>
                      {step.label}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Main area: empty state OR 2-column filled cart */}
        {isEmpty ? (
          <div className="mt-8">
            <div className="rounded-[24px] border border-[#E6ECF2] bg-white px-6 py-12 text-center sm:py-16">
              <EmptyCartIllustration />
              <h2 className="mt-4 text-[26px] font-extrabold tracking-[-0.025em] text-[#142438] sm:text-[32px]">
                Your cart is empty.
              </h2>
              <p className="mx-auto mt-2 max-w-[440px] text-[15px] leading-relaxed text-[#4A5B73]">
                Team jerseys with names, trophies with engraving and school
                furniture are a few taps away.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href={routes.public.shop}
                  className="inline-flex h-12 items-center justify-center rounded-full bg-[#1B9800] px-7 text-[14.5px] font-extrabold text-white transition-colors hover:bg-[#157A00]"
                >
                  Start shopping
                </Link>
                <Link
                  href={`${routes.public.login}?next=${encodeURIComponent(routes.public.cart)}`}
                  className="inline-flex h-12 items-center justify-center rounded-full border border-[#DCE3EA] bg-white px-6 text-[14.5px] font-bold text-[#142438] transition-colors hover:border-[#142438]"
                >
                  Log in to see your saved cart
                </Link>
              </div>

              <div className="mx-auto mt-10 grid max-w-[820px] grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                {EMPTY_CATEGORY_CARDS.map((card) => (
                  <Link
                    key={card.href}
                    href={card.href}
                    className="group relative flex h-[148px] items-end overflow-hidden rounded-[18px] bg-[#142438] p-4 text-left transition-transform duration-300 hover:-translate-y-1"
                  >
                    <Image
                      src={card.image}
                      alt={card.alt}
                      fill
                      sizes="260px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0B1626]/88 via-[#0B1626]/28 to-transparent"
                    />
                    <span className="relative z-10 inline-flex items-center gap-1.5 text-[16px] font-extrabold text-white">
                      {card.label}
                      <LuArrowRight aria-hidden className="size-4 text-[#FFCC0D]" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Keep Saved for later visible under the empty block */}
            {savedItems.length > 0 && (
              <div className="mt-8">
                <CartItems
                  items={[]}
                  savedItems={savedItems}
                  pincode={pincode}
                  pincodeDeliverable={pincodeDeliverable}
                  onSavePincode={(pin) => {
                    setPincode(pin);
                    savePincode(pin);
                  }}
                  undoBanner={undoState ? { message: undoState.message } : null}
                  onUndo={handleUndo}
                  onUpdateQty={updateCartItemQty}
                  onSaveForLater={handleSaveForLater}
                  onRemove={handleRemove}
                  onMoveSavedToCart={moveSavedToCart}
                  onRemoveSaved={removeSavedItem}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_420px]">
            <CartItems
              items={items}
              savedItems={savedItems}
              pincode={pincode}
              pincodeDeliverable={pincodeDeliverable}
              onSavePincode={(pin) => {
                setPincode(pin);
                savePincode(pin);
              }}
              undoBanner={undoState ? { message: undoState.message } : null}
              onUndo={handleUndo}
              onUpdateQty={updateCartItemQty}
              onSaveForLater={handleSaveForLater}
              onRemove={handleRemove}
              onMoveSavedToCart={moveSavedToCart}
              onRemoveSaved={removeSavedItem}
            />

            <CartSummary
              totalQty={totalQty}
              itemsMrp={itemsMrp}
              mrpDiscount={mrpDiscount}
              subtotal={subtotal}
              appliedCoupon={appliedCoupon}
              couponError={couponError}
              couponShake={couponShake}
              publicCoupons={publicCoupons}
              onApplyCoupon={handleApplyCoupon}
              onRemoveCoupon={() => {
                setCouponCode(null);
                setCouponError(null);
              }}
              hasPersonalised={hasPersonalised}
              checkoutBlockReason={checkoutBlockReason}
            />
          </div>
        )}

        {/* You may also like */}
        {recommended.length > 0 && (
          <section
            aria-labelledby="cart-recommended-heading"
            className="mt-14 lg:mt-16"
          >
            <h2
              id="cart-recommended-heading"
              className="text-[24px] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
            >
              You may also like.{" "}
              <span className="font-semibold text-[#8A96A5]">
                Teams often add these.
              </span>
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {recommended.map((product) => (
                <ShopItemCard
                  key={product.id}
                  product={product}
                  className="h-full"
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile sticky bottom checkout bar */}
      {!isEmpty && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-[#E3E9EF] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold text-[#64748B]">
              Total · {totalQty} {totalQty === 1 ? "item" : "items"}
            </p>
            <p className="text-[19px] leading-tight font-extrabold text-[#142438] tabular-nums">
              {formatInr(finalTotal)}
            </p>
          </div>
          {checkoutBlockReason ? (
            <button
              type="button"
              aria-disabled="true"
              className="inline-flex h-11 shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-full bg-[#DCE3EA] px-6 text-[14px] font-extrabold text-[#64748B]"
            >
              <LuLock aria-hidden className="size-3.5" />
              <span>Checkout</span>
            </button>
          ) : (
            <Link
              href={routes.public.checkout}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#1B9800] px-6 text-[14px] font-extrabold text-white"
            >
              <LuLock aria-hidden className="size-3.5" />
              <span>Checkout</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

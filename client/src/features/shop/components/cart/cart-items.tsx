"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  LuChevronDown,
  LuHeart,
  LuMapPin,
  LuMinus,
  LuPencil,
  LuPlus,
  LuTrash2,
  LuX,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import { getPincodeCityLabel } from "@/lib/pincode";

import { getCartLineId } from "../../cart-store";
import type { CartEntry } from "../../types";
import { DevTodoChip } from "../catalogue/dev-todo-chip";

type CartItemsProps = {
  items: readonly CartEntry[];
  savedItems: readonly CartEntry[];
  pincode: string;
  pincodeDeliverable: boolean;
  onSavePincode: (pin: string) => void;
  undoBanner: { message: string } | null;
  onUndo: () => void;
  onUpdateQty: (lineId: string, nextQty: number) => void;
  onSaveForLater: (lineId: string) => void;
  onRemove: (lineId: string) => void;
  onMoveSavedToCart: (lineId: string) => void;
  onRemoveSaved: (lineId: string) => void;
};

export function CartItems({
  items,
  savedItems,
  pincode,
  pincodeDeliverable,
  onSavePincode,
  undoBanner,
  onUndo,
  onUpdateQty,
  onSaveForLater,
  onRemove,
  onMoveSavedToCart,
  onRemoveSaved,
}: CartItemsProps) {
  const [pinSheetOpen, setPinSheetOpen] = useState(false);
  const [pinInput, setPinInput] = useState(pincode);
  const [pinError, setPinError] = useState<string | null>(null);
  const [expandedNames, setExpandedNames] = useState<Record<string, boolean>>(
    {},
  );
  const [exitingIds, setExitingIds] = useState<Record<string, boolean>>({});

  const cityLabel = getPincodeCityLabel(pincode);

  function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = pinInput.replace(/\D/g, "");
    if (clean.length !== 6) {
      setPinError("Enter a 6-digit pincode.");
      return;
    }
    setPinError(null);
    onSavePincode(clean);
    setPinSheetOpen(false);
  }

  function triggerExit(lineId: string, action: () => void) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      action();
      return;
    }
    setExitingIds((prev) => ({ ...prev, [lineId]: true }));
    window.setTimeout(() => {
      action();
      setExitingIds((prev) => {
        const next = { ...prev };
        delete next[lineId];
        return next;
      });
    }, 260);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Deliver-to bar */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-[16px] border px-4 py-3",
          pincode && !pincodeDeliverable
            ? "border-[#F8C8C8] bg-[#FEF2F2]"
            : "border-[#E6ECF2] bg-white",
        )}
      >
        <div className="flex items-start gap-2.5">
          <LuMapPin
            aria-hidden="true"
            className={cn(
              "mt-0.5 size-4 shrink-0",
              pincode && !pincodeDeliverable
                ? "text-[#E6222E]"
                : "text-[#0033B8]",
            )}
          />
          <div>
            {pincode ? (
              <>
                <p className="text-[13.5px] font-medium text-[#142438]">
                  Deliver to{" "}
                  <strong className="font-extrabold">
                    {pincode} · {cityLabel}
                  </strong>
                </p>
                {pincodeDeliverable ? (
                  <p className="text-[12px] text-[#64748B]">
                    Delivery dates show at checkout{" "}
                    <DevTodoChip label="TODO" />
                  </p>
                ) : (
                  <p className="text-[12px] font-semibold text-[#E6222E]">
                    We don&apos;t deliver to {pincode} yet.
                  </p>
                )}
              </>
            ) : (
              <p className="text-[13.5px] font-semibold text-[#4A5B73]">
                Add a pincode to see delivery
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setPinInput(pincode);
            setPinError(null);
            setPinSheetOpen(true);
          }}
          className="cursor-pointer text-[13px] font-bold text-[#0033B8] hover:underline"
        >
          {pincode ? "Change" : "Add pincode"}
        </button>
      </div>

      {/* Undo bar */}
      {undoBanner && (
        <div
          role="status"
          aria-live="polite"
          className="cart-undo-in flex items-center justify-between gap-4 rounded-[14px] bg-[#142438] px-4 py-3 text-[13.5px] font-medium text-white shadow-md"
        >
          <span>{undoBanner.message}</span>
          <button
            type="button"
            onClick={onUndo}
            className="cursor-pointer text-[13px] font-extrabold text-[#FFCC0D] hover:underline"
          >
            Undo
          </button>
        </div>
      )}

      {/* Cart lines */}
      {items.length > 0 && (
        <div className="flex flex-col gap-3.5">
          {items.map((item) => {
            const lineId = getCartLineId(item);
            const productHref = routes.public.shopItem(
              item.category,
              item.slug,
            );
            const hasNames =
              Boolean(item.personalisationRows && item.personalisationRows.length > 0);
            const hasEngraving = Boolean(item.engravingText);
            const isPersonalised = hasNames || hasEngraving;
            const namesOpen = Boolean(expandedNames[lineId]);
            const lineTotal = item.price * item.quantity;
            const hasMrp =
              typeof item.mrp === "number" &&
              item.mrp > item.price &&
              item.price > 0;
            const mrpTotal = hasMrp ? item.mrp! * item.quantity : 0;
            const discountPct = hasMrp
              ? Math.round(((item.mrp! - item.price) / item.mrp!) * 100)
              : 0;
            const stockLeft = item.stockLeft ?? 50;
            const lowStock = !isPersonalised && stockLeft <= 3 && stockLeft > 0;
            const headingId = `cart-line-${lineId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
            const isExiting = Boolean(exitingIds[lineId]);

            return (
              <article
                key={lineId}
                aria-labelledby={headingId}
                className={cn(
                  "rounded-[20px] border border-[#E6ECF2] bg-white p-4 transition-[opacity,transform] duration-250 sm:p-5",
                  isExiting && "-translate-x-4 opacity-0",
                  (item.problem || (pincode && !pincodeDeliverable)) &&
                    "border-[#F5B5B5]",
                )}
              >
                <div className="grid grid-cols-[92px_minmax(0,1fr)] gap-3.5 sm:grid-cols-[126px_minmax(0,1fr)_auto] sm:gap-5">
                  {/* Photo */}
                  <Link
                    href={productHref}
                    style={{ backgroundColor: item.tint ?? "#F5F7FA" }}
                    className="relative h-[108px] w-[92px] shrink-0 overflow-hidden rounded-[16px] sm:h-[132px] sm:w-[126px]"
                  >
                    <Image
                      src={item.image || "/images/photos/trophy-cup.webp"}
                      alt={item.name}
                      fill
                      sizes="132px"
                      className="object-contain p-3"
                    />
                  </Link>

                  {/* Details */}
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold tracking-[0.08em] text-[#8A96A5] uppercase">
                      {item.categoryLabel ??
                        (item.category === "t-shirts"
                          ? "T-shirt"
                          : item.category === "trophies"
                            ? "Trophy"
                            : "Furniture")}
                      {item.typeSlug ? ` · ${item.typeSlug.toUpperCase()}` : ""}
                    </p>
                    <Link
                      href={productHref}
                      id={headingId}
                      className="mt-0.5 block truncate text-[16px] font-extrabold text-[#142438] hover:text-[#0033B8] sm:text-[18px]"
                    >
                      {item.name}
                    </Link>

                    {/* Chips */}
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {item.colour && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F4F7] px-2.5 py-1 text-[11.5px] font-semibold text-[#142438]">
                          <span
                            aria-hidden="true"
                            className="size-2.5 rounded-full ring-1 ring-black/15"
                            style={{
                              backgroundColor: item.colourHex ?? "#0033B8",
                            }}
                          />
                          {item.colour}
                        </span>
                      )}
                      {item.size && !hasNames && (
                        <span className="inline-flex items-center rounded-full bg-[#F2F4F7] px-2.5 py-1 text-[11.5px] font-semibold text-[#142438]">
                          Size {item.size}
                        </span>
                      )}
                      {hasNames && (
                        <span className="inline-flex items-center rounded-full bg-[#EFEAFE] px-2.5 py-1 text-[11.5px] font-bold text-[#4937B8]">
                          {item.personalisationRows!.length}{" "}
                          {item.personalisationRows!.length === 1
                            ? "shirt"
                            : "shirts"}{" "}
                          · names + numbers
                        </span>
                      )}
                      {hasEngraving && (
                        <span className="inline-flex items-center rounded-full bg-[#EFEAFE] px-2.5 py-1 text-[11.5px] font-bold text-[#4937B8]">
                          Engraving
                        </span>
                      )}
                    </div>

                    {/* Mobile inline price */}
                    <div className="mt-2 flex flex-wrap items-baseline gap-2 sm:hidden">
                      <span className="text-[18px] font-extrabold text-[#142438] tabular-nums">
                        {formatInr(lineTotal)}
                      </span>
                      {hasMrp && (
                        <>
                          <span className="text-[12.5px] text-[#8A96A5] line-through tabular-nums">
                            {formatInr(mrpTotal)}
                          </span>
                          <span className="text-[11.5px] font-extrabold text-[#E6222E]">
                            {discountPct}% off
                          </span>
                        </>
                      )}
                    </div>

                    {/* Low stock or delivery / server problem note */}
                    {lowStock && (
                      <p className="mt-2 text-[12px] font-bold text-[#B86E00]">
                        Only {stockLeft} left
                        {item.size ? ` in size ${item.size}` : ""}
                      </p>
                    )}

                    {pincode && !pincodeDeliverable && (
                      <p className="mt-2 text-[12px] font-bold text-[#E6222E]">
                        Not deliverable here
                      </p>
                    )}

                    {item.problem?.type === "price_changed" && (
                      <p className="mt-2 text-[12px] font-bold text-[#E6222E]">
                        Price changed from {formatInr(item.problem.oldPrice)} to{" "}
                        {formatInr(item.price)}
                      </p>
                    )}
                    {item.problem?.type === "out_of_stock" && (
                      <p className="mt-2 text-[12px] font-bold text-[#E6222E]">
                        Out of stock: remove it or save for later
                      </p>
                    )}
                    {item.problem?.type === "not_sold" && (
                      <p className="mt-2 text-[12px] font-bold text-[#E6222E]">
                        No longer sold
                      </p>
                    )}

                    {/* Personalised jersey: names toggle & table */}
                    {hasNames && (
                      <div className="mt-2.5">
                        <button
                          type="button"
                          aria-expanded={namesOpen}
                          onClick={() =>
                            setExpandedNames((prev) => ({
                              ...prev,
                              [lineId]: !prev[lineId],
                            }))
                          }
                          className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-bold text-[#0033B8] hover:underline"
                        >
                          <span>
                            {namesOpen
                              ? "Hide names"
                              : `Show ${item.personalisationRows!.length} names`}
                          </span>
                          <LuChevronDown
                            aria-hidden
                            className={cn(
                              "size-4 transition-transform duration-250",
                              namesOpen && "rotate-180",
                            )}
                          />
                        </button>

                        <div
                          className={cn(
                            "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                            namesOpen
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0",
                          )}
                        >
                          <div className="overflow-hidden">
                            <div className="mt-2 overflow-hidden rounded-[12px] border border-[#E6ECF2]">
                              <table className="w-full text-left text-[12px]">
                                <thead className="bg-[#F5F7FA] text-[#64748B]">
                                  <tr>
                                    <th className="px-3 py-2 font-bold">#</th>
                                    <th className="px-3 py-2 font-bold">
                                      Name on back
                                    </th>
                                    <th className="px-3 py-2 font-bold">No.</th>
                                    <th className="px-3 py-2 font-bold">Size</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EDF1F5]">
                                  {item.personalisationRows!.map((r, i) => (
                                    <tr key={r.id}>
                                      <td className="px-3 py-1.5 text-[#8A96A5] tabular-nums">
                                        {i + 1}
                                      </td>
                                      <td className="px-3 py-1.5 font-bold text-[#142438]">
                                        {r.name}
                                      </td>
                                      <td className="px-3 py-1.5 font-semibold text-[#142438] tabular-nums">
                                        {r.number}
                                      </td>
                                      <td className="px-3 py-1.5 font-semibold text-[#142438]">
                                        {r.size}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            {item.logoFileName && (
                              <p className="mt-2 inline-flex rounded-full bg-[#F2F4F7] px-2.5 py-1 text-[11.5px] font-semibold text-[#142438]">
                                {item.logoFileName} · chest
                              </p>
                            )}
                          </div>
                        </div>

                        <p className="mt-2.5 rounded-[10px] bg-[#FFF8DB] px-3 py-2 text-[11.5px] leading-snug text-[#6B4F00]">
                          Made to order: printed after you pay. Returns only if
                          faulty <DevTodoChip label="TODO policy" />
                        </p>
                      </div>
                    )}

                    {/* Trophy engraving box */}
                    {hasEngraving && (
                      <div className="mt-2.5 rounded-[12px] border border-[#E6ECF2] bg-[#F5F7FA] px-3 py-2.5">
                        <p className="text-[10px] font-extrabold tracking-[0.12em] text-[#8A96A5] uppercase">
                          On the plate
                        </p>
                        <p className="mt-0.5 text-[13px] font-extrabold text-[#142438]">
                          {item.engravingText}
                        </p>
                      </div>
                    )}

                    {/* Actions row (desktop inside details column) */}
                    <div className="mt-3.5 hidden flex-wrap items-center gap-4 sm:flex">
                      {!hasNames ? (
                        <div className="inline-flex h-9 items-center overflow-hidden rounded-full border border-[#DCE3EA] bg-white">
                          <button
                            type="button"
                            disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() =>
                              onUpdateQty(lineId, item.quantity - 1)
                            }
                            className="inline-flex size-9 cursor-pointer items-center justify-center text-[#142438] hover:bg-[#F5F7FA] disabled:opacity-35"
                          >
                            <LuMinus aria-hidden className="size-3.5" />
                          </button>
                          <output
                            aria-live="polite"
                            className="min-w-[28px] text-center text-[13.5px] font-extrabold text-[#142438] tabular-nums"
                          >
                            {item.quantity}
                          </output>
                          <button
                            type="button"
                            disabled={item.quantity >= stockLeft}
                            title={
                              item.quantity >= stockLeft
                                ? `Only ${stockLeft} left`
                                : undefined
                            }
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() =>
                              onUpdateQty(lineId, item.quantity + 1)
                            }
                            className="inline-flex size-9 cursor-pointer items-center justify-center text-[#142438] hover:bg-[#F5F7FA] disabled:opacity-35"
                          >
                            <LuPlus aria-hidden className="size-3.5" />
                          </button>
                        </div>
                      ) : (
                        <Link
                          href={`${productHref}?line=${encodeURIComponent(lineId)}`}
                          className="inline-flex items-center gap-1 text-[13px] font-bold text-[#0033B8] hover:underline"
                        >
                          <LuPencil aria-hidden className="size-3.5" />
                          <span>Edit names</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          triggerExit(lineId, () => onSaveForLater(lineId))
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-[#4A5B73] hover:text-[#142438]"
                      >
                        <LuHeart aria-hidden className="size-3.5" />
                        <span>Save for later</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          triggerExit(lineId, () => onRemove(lineId))
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-semibold text-[#4A5B73] hover:text-[#E6222E]"
                      >
                        <LuTrash2 aria-hidden className="size-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>

                  {/* Desktop right price column */}
                  <div className="hidden min-w-[130px] flex-col items-end text-right sm:flex">
                    <span className="text-[22px] leading-tight font-extrabold text-[#142438] tabular-nums">
                      {formatInr(lineTotal)}
                    </span>
                    {hasMrp && (
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="text-[12.5px] text-[#8A96A5] line-through tabular-nums">
                          {formatInr(mrpTotal)}
                        </span>
                        <span className="text-[12px] font-extrabold text-[#E6222E]">
                          {discountPct}% off
                        </span>
                      </div>
                    )}
                    <span className="mt-1 text-[12px] text-[#64748B] tabular-nums">
                      {formatInr(item.price)}{" "}
                      {item.category === "t-shirts" ? "per shirt" : "each"}
                    </span>
                    {isPersonalised && (
                      <span className="mt-1 text-[11.5px] font-bold text-[#5A4FCF]">
                        + {hasNames ? "print" : "engraving"} ₹—{" "}
                        <DevTodoChip label="TODO" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Mobile full-width actions */}
                <div className="mt-3.5 flex flex-wrap items-center gap-3 border-t border-[#EDF1F5] pt-3 sm:hidden">
                  {!hasNames ? (
                    <div className="inline-flex h-9 items-center overflow-hidden rounded-full border border-[#DCE3EA] bg-white">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => onUpdateQty(lineId, item.quantity - 1)}
                        className="inline-flex size-9 cursor-pointer items-center justify-center text-[#142438] disabled:opacity-35"
                      >
                        <LuMinus aria-hidden className="size-3.5" />
                      </button>
                      <output
                        aria-live="polite"
                        className="min-w-[26px] text-center text-[13px] font-extrabold text-[#142438] tabular-nums"
                      >
                        {item.quantity}
                      </output>
                      <button
                        type="button"
                        disabled={item.quantity >= stockLeft}
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => onUpdateQty(lineId, item.quantity + 1)}
                        className="inline-flex size-9 cursor-pointer items-center justify-center text-[#142438] disabled:opacity-35"
                      >
                        <LuPlus aria-hidden className="size-3.5" />
                      </button>
                    </div>
                  ) : (
                    <Link
                      href={`${productHref}?line=${encodeURIComponent(lineId)}`}
                      className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#0033B8]"
                    >
                      <LuPencil aria-hidden className="size-3.5" />
                      <span>Edit names</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      triggerExit(lineId, () => onSaveForLater(lineId))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-semibold text-[#4A5B73]"
                  >
                    <LuHeart aria-hidden className="size-3.5" />
                    <span>Save</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerExit(lineId, () => onRemove(lineId))}
                    className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-semibold text-[#4A5B73]"
                  >
                    <LuTrash2 aria-hidden className="size-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Saved for later */}
      {savedItems.length > 0 && (
        <section
          aria-labelledby="saved-for-later-heading"
          className="mt-4"
        >
          <div className="flex items-baseline gap-2">
            <h2
              id="saved-for-later-heading"
              className="text-[20px] font-extrabold text-[#142438]"
            >
              Saved for later
            </h2>
            <span className="text-[13px] font-medium text-[#8A96A5]">
              {savedItems.length}{" "}
              {savedItems.length === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-3">
            {savedItems.map((item) => {
              const lineId = getCartLineId(item);
              return (
                <article
                  key={lineId}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#E6ECF2] bg-white p-3.5 sm:p-4"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      style={{ backgroundColor: item.tint ?? "#F5F7FA" }}
                      className="relative size-[68px] shrink-0 overflow-hidden rounded-[12px]"
                    >
                      <Image
                        src={item.image || "/images/photos/trophy-cup.webp"}
                        alt={item.name}
                        fill
                        sizes="68px"
                        className="object-contain p-2"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-extrabold tracking-[0.08em] text-[#8A96A5] uppercase">
                        {item.categoryLabel ?? item.category}
                      </p>
                      <p className="truncate text-[15px] font-extrabold text-[#142438]">
                        {item.name}
                      </p>
                      <p className="text-[12.5px] text-[#4A5B73]">
                        {item.colour ? `${item.colour} · ` : ""}
                        {formatInr(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full items-center gap-2 sm:w-auto">
                    <button
                      type="button"
                      onClick={() => onMoveSavedToCart(lineId)}
                      className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full border border-[#DCE3EA] bg-white px-5 text-[13px] font-bold text-[#142438] hover:border-[#142438] sm:flex-none"
                    >
                      Move to cart
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.name} from saved items`}
                      onClick={() => onRemoveSaved(lineId)}
                      className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#8A96A5] hover:bg-[#FEF2F2] hover:text-[#E6222E]"
                    >
                      <LuTrash2 aria-hidden className="size-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="mt-2 text-[12px] text-[#8A96A5]">
            Saved on this device. Log in to keep them on every device.
          </p>
        </section>
      )}

      {/* Pincode change modal */}
      {pinSheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Update delivery pincode"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#142438]/50 p-4 backdrop-blur-xs"
          onClick={() => setPinSheetOpen(false)}
        >
          <form
            onSubmit={handlePinSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-[20px] bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-extrabold text-[#142438]">
                Delivery pincode
              </h2>
              <button
                type="button"
                onClick={() => setPinSheetOpen(false)}
                aria-label="Close pincode dialog"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[#4A5B73] hover:bg-[#F2F5F9]"
              >
                <LuX aria-hidden className="size-4" />
              </button>
            </div>
            <label className="mt-3 block">
              <span className="sr-only">Enter 6-digit pincode</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoFocus
                placeholder="e.g. 452001"
                value={pinInput}
                onChange={(e) =>
                  setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="h-11 w-full rounded-[12px] border border-[#DCE3EA] px-3.5 text-[15px] font-bold text-[#142438] outline-none focus:border-[#0033B8]"
              />
            </label>
            {pinError && (
              <p className="mt-1.5 text-[12px] font-semibold text-[#E6222E]">
                {pinError}
              </p>
            )}
            <button
              type="submit"
              className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-[#142438] text-[14px] font-bold text-white hover:bg-[#0033B8]"
            >
              Check pincode
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

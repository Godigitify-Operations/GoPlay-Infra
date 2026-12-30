"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  LuArrowRight,
  LuCheck,
  LuCreditCard,
  LuFileText,
  LuMapPin,
  LuMinus,
  LuPlus,
  LuRotateCcw,
  LuShieldCheck,
  LuShoppingCart,
  LuStar,
  LuTrash2,
  LuUpload,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { isCustomerLoggedIn } from "@/lib/checkout-session";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import {
  addGuestCartItem,
  readSavedPincode,
  savePincode,
} from "../../cart-store";
import type {
  PersonaliseRow,
  ShopColourOption,
  ShopProductDetail,
  ShopSize,
} from "../../types";
import { getPincodeCityLabel } from "@/lib/pincode";
import { DevTodoChip } from "./dev-todo-chip";

const ENGRAVING_FONTS = ["Classic serif", "Clean sans", "Bold block"] as const;

export type LivePersonalisePreview = {
  name?: string;
  number?: string;
  logoUrl?: string | null;
  engravingLines?: readonly string[];
};

type ItemBuyBoxProps = {
  detail: ShopProductDetail;
  selectedColour: ShopColourOption;
  onSelectColour: (colour: ShopColourOption) => void;
  selectedSize: ShopSize | null;
  onSelectSize: (size: ShopSize) => void;
  onJumpToSizeGuide: () => void;
  onJumpToReviews: () => void;
  sizeSectionRef: React.RefObject<HTMLFieldSetElement | null>;
  addBtnRef: React.RefObject<HTMLButtonElement | null>;
  externalAddSignal: number;
  onPreviewChange?: (preview: LivePersonalisePreview) => void;
};

let rowSeq = 1;

export function ItemBuyBox({
  detail,
  selectedColour,
  onSelectColour,
  selectedSize,
  onSelectSize,
  onJumpToSizeGuide,
  onJumpToReviews,
  sizeSectionRef,
  addBtnRef,
  externalAddSignal,
  onPreviewChange,
}: ItemBuyBoxProps) {
  const router = useRouter();
  const { product } = detail;
  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const isQuoteOnly = product.purchaseEligibility === "quote";
  const allOutOfStock = hasVariants
    ? product.variants!.every((v) => v.stock <= 0)
    : typeof product.stock === "number" && product.stock <= 0;

  const hasDiscount =
    !isQuoteOnly &&
    typeof product.mrp === "number" &&
    product.mrp > product.price &&
    product.price > 0;
  const discountPercent = hasDiscount
    ? Math.round(((product.mrp! - product.price) / product.mrp!) * 100)
    : 0;

  const [mode, setMode] = useState<"plain" | "personalise">("plain");
  const [qty, setQty] = useState(1);

  // Names & numbers rows (T-shirts)
  const [rows, setRows] = useState<PersonaliseRow[]>([
    { id: "r-init", name: "", number: "", size: "M" },
  ]);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [invalidRowIds, setInvalidRowIds] = useState<string[]>([]);

  // Engraving (Trophies)
  const [engravingLines, setEngravingLines] = useState(["", "", ""]);
  const [engravingFont, setEngravingFont] =
    useState<(typeof ENGRAVING_FONTS)[number]>("Classic serif");

  // Status / validation
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeSizes, setShakeSizes] = useState(false);
  const [added, setAdded] = useState(false);

  // Pincode check
  const [pincodeInput, setPincodeInput] = useState("");
  const [checkedPin, setCheckedPin] = useState<string>("");
  const [pinError, setPinError] = useState<string | null>(null);

  useEffect(() => {
    const saved = readSavedPincode();
    if (saved) {
      requestAnimationFrame(() => {
        setCheckedPin(saved);
        setPincodeInput(saved);
      });
    }
  }, []);

  // Sync first row's name/number, logo, and engraving live with the 3D view.
  const firstRowName = rows[0]?.name ?? "";
  const firstRowNumber = rows[0]?.number ?? "";
  useEffect(() => {
    onPreviewChange?.({
      name: firstRowName,
      number: firstRowNumber,
      logoUrl: logoPreview,
      engravingLines,
    });
  }, [firstRowName, firstRowNumber, logoPreview, engravingLines, onPreviewChange]);

  // Reset "Added" state whenever selection changes.
  const resetAdded = () => {
    if (added) setAdded(false);
    setErrorMsg(null);
  };

  // Triggered when the sticky mini bar or mobile buy bar clicks Add to cart.
  const prevSignal = useRef(externalAddSignal);
  useEffect(() => {
    if (externalAddSignal > prevSignal.current) {
      prevSignal.current = externalAddSignal;
      requestAnimationFrame(() => handleAdd("cart"));
    }
  });

  const inStockSizesCount = hasVariants
    ? product.variants!.filter((v) => v.stock > 0).length
    : 0;
  const chosenVariant =
    hasVariants && selectedSize
      ? product.variants!.find((v) => v.size === selectedSize) ?? null
      : null;

  let stockLineText = "";
  let stockTone: "green" | "amber" | "grey" = "green";
  if (allOutOfStock) {
    stockLineText = "Out of stock";
    stockTone = "grey";
  } else if (hasVariants) {
    if (!selectedSize) {
      stockLineText = `In stock in ${inStockSizesCount} of ${product.variants!.length} sizes`;
      stockTone = "green";
    } else if (chosenVariant && chosenVariant.stock <= 3) {
      stockLineText = `Only ${chosenVariant.stock} left in ${selectedSize}`;
      stockTone = "amber";
    } else {
      stockLineText = `In stock in ${selectedSize}`;
      stockTone = "green";
    }
  } else if (typeof product.stock === "number") {
    if (product.stock <= 3) {
      stockLineText = `Only ${product.stock} left in stock`;
      stockTone = "amber";
    } else {
      stockLineText = "In stock and ready to ship";
      stockTone = "green";
    }
  }

  const isNamesMode =
    detail.customisationMode === "name_number" && mode === "personalise";
  const isEngravingMode =
    detail.customisationMode === "engraving" && mode === "personalise";
  const effectiveQty = isNamesMode ? rows.length : qty;

  let priceNote = "per unit";
  if (product.category === "t-shirts") {
    if (isNamesMode) {
      priceNote = `${formatInr(product.price)} × ${rows.length} ${rows.length === 1 ? "shirt" : "shirts"} + print`;
    } else if (qty > 1) {
      priceNote = `${formatInr(product.price)} × ${qty}`;
    } else {
      priceNote = "per shirt";
    }
  } else if (qty > 1) {
    priceNote = `${formatInr(product.price)} × ${qty}`;
  }

  function triggerShake() {
    setShakeSizes(false);
    requestAnimationFrame(() => {
      setShakeSizes(true);
      window.setTimeout(() => setShakeSizes(false), 320);
    });
  }

  function handleAdd(action: "cart" | "buy") {
    setErrorMsg(null);
    setInvalidRowIds([]);

    if (allOutOfStock || isQuoteOnly) return;

    // PRD S2: Add to cart asks a logged-out visitor to log in, then returns to the same product.
    if (!isCustomerLoggedIn()) {
      const returnTo = routes.public.shopItem(product.category, product.slug);
      router.push(`${routes.public.login}?next=${encodeURIComponent(returnTo)}`);
      return;
    }

    if (isNamesMode) {
      if (rows.length > 50) {
        setErrorMsg("For more than 50 shirts, ask for a bulk quote.");
        return;
      }
      const badIds = rows
        .filter((r) => !r.name.trim() || !r.number.trim())
        .map((r) => r.id);
      if (badIds.length > 0) {
        setInvalidRowIds(badIds);
        setErrorMsg(
          "Fill a name and number for each shirt, or remove the empty row.",
        );
        return;
      }

      // Add grouped by size in guest cart.
      const note = `Personalised (${rows.length} ${rows.length === 1 ? "shirt" : "shirts"})`;
      const res = addGuestCartItem(product, {
        size: rows[0].size,
        quantity: rows.length,
        colour: selectedColour.name,
        colourHex: selectedColour.hex,
        image: selectedColour.images[0]?.src,
        personalisationNote: note,
        personalisationRows: rows.map((r) => ({ ...r })),
        logoFileName: logoName,
      });
      if (!res.ok) {
        setErrorMsg(res.message);
        return;
      }
      setAdded(true);
      if (action === "buy") router.push(routes.public.checkout);
      return;
    }

    if (hasVariants && !selectedSize) {
      setErrorMsg("Choose a size first.");
      triggerShake();
      sizeSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }

    const engravingRaw = isEngravingMode
      ? engravingLines
          .map((l) => l.trim())
          .filter(Boolean)
          .join(" · ")
      : "";
    const engravingNote = engravingRaw
      ? `Engraving (${engravingFont})`
      : undefined;

    const res = addGuestCartItem(product, {
      size: selectedSize ?? undefined,
      quantity: qty,
      colour: selectedColour.name,
      colourHex: selectedColour.hex,
      image: selectedColour.images[0]?.src,
      personalisationNote: engravingNote,
      engravingText: engravingRaw || null,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setAdded(true);
    if (action === "buy") router.push(routes.public.checkout);
  }

  function handlePasteApply() {
    const parsed: PersonaliseRow[] = [];
    pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .forEach((line) => {
        const parts = line.split(/[,\t]+/).map((p) => p.trim());
        const name = (parts[0] ?? "").slice(0, 12).toUpperCase();
        const number = (parts[1] ?? "").replace(/\D/g, "").slice(0, 2);
        const rawSize = (parts[2] ?? "M").toUpperCase();
        const validSize: ShopSize = (
          ["S", "M", "L", "XL", "XXL"].includes(rawSize) ? rawSize : "M"
        ) as ShopSize;
        if (name || number) {
          parsed.push({
            id: `r-${++rowSeq}`,
            name,
            number,
            size: validSize,
          });
        }
      });

    if (parsed.length > 0) {
      setRows((prev) =>
        [
          ...prev.filter((r) => r.name.trim() || r.number.trim()),
          ...parsed,
        ].slice(0, 50),
      );
      setPasteText("");
      setPasteOpen(false);
      resetAdded();
    }
  }

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/svg+xml"].includes(file.type)) {
      setLogoError("Please upload a PNG or SVG file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLogoError("File must be under 5 MB.");
      return;
    }
    setLogoName(file.name);
    setLogoPreview(URL.createObjectURL(file));
    resetAdded();
  }

  function handleCheckPin(e: React.FormEvent) {
    e.preventDefault();
    setPinError(null);
    const clean = pincodeInput.replace(/\D/g, "");
    if (clean.length !== 6) {
      setPinError("Enter a 6-digit pincode.");
      return;
    }
    setCheckedPin(clean);
    savePincode(clean);
  }

  const cityLabel = getPincodeCityLabel(checkedPin);
  const hasReviews = (product.approvedReviewCount ?? 0) >= 1;
  const addButtonLabel = isNamesMode
    ? `Add ${rows.length} ${rows.length === 1 ? "shirt" : "shirts"} to cart`
    : "Add to cart";

  return (
    <div className="flex flex-col gap-5 px-3 sm:px-0">
      {/* Top line + rating */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11.5px] font-extrabold tracking-[0.14em] text-[#8A96A5] uppercase">
          {detail.eyebrow}
        </p>

        {hasReviews ? (
          <button
            type="button"
            onClick={onJumpToReviews}
            className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-bold text-[#142438] hover:text-[#0033B8]"
          >
            <LuStar
              aria-hidden
              className="size-3.5 fill-[#D99A00] text-[#D99A00]"
            />
            <span>{product.approvedRating?.toFixed(1)}</span>
            <span className="font-normal text-[#8A96A5]">
              ({product.approvedReviewCount})
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onJumpToReviews}
            className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-[#8A96A5] hover:text-[#142438]"
          >
            <LuStar aria-hidden className="size-3.5" />
            <span>Be the first to review</span>
          </button>
        )}
      </div>

      {/* H1 & short description */}
      <div className="-mt-2">
        <h1 className="text-[28px] leading-[1.1] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[38px]">
          {product.name}
        </h1>
        <p className="mt-2.5 text-[15px] leading-[1.55] text-[#4A5B73]">
          {detail.shortDescription}
        </p>
      </div>

      {/* Price block */}
      <div className="border-b border-[#EDF1F5] pb-5">
        {isQuoteOnly ? (
          <p className="text-[28px] font-extrabold text-[#142438]">
            Price on quote
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-[36px] leading-none font-extrabold text-[#142438] tabular-nums">
                {formatInr(product.price)}
              </span>
              <span className="text-[14px] font-medium text-[#64748B]">
                {priceNote}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-[15px] text-[#8A96A5] line-through tabular-nums">
                    {formatInr(product.mrp!)}
                  </span>
                  <span className="rounded-full bg-[#FDECEC] px-2 py-0.5 text-[12px] font-extrabold text-[#E6222E] tabular-nums">
                    {discountPercent}% off
                  </span>
                </>
              )}
            </div>
            <p className="mt-1.5 text-[12.5px] text-[#64748B]">
              Incl. of all taxes <DevTodoChip label="TODO GST" />
              {product.isSamplePrice && (
                <span className="ml-2 text-[#8A96A5]">Sample price</span>
              )}
            </p>
          </>
        )}
      </div>

      {/* Colour picker */}
      {detail.colourOptions.length > 0 && (
        <fieldset>
          <div className="flex items-center justify-between text-[13.5px]">
            <legend className="font-extrabold text-[#142438]">Colour</legend>
            <span className="font-semibold text-[#4A5B73]">
              {selectedColour.name}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            {detail.colourOptions.map((col) => {
              const active = col.key === selectedColour.key;
              return (
                <button
                  key={col.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={col.name}
                  onClick={() => {
                    onSelectColour(col);
                    resetAdded();
                  }}
                  style={{ backgroundColor: col.tint }}
                  className={cn(
                    "relative size-[60px] cursor-pointer overflow-hidden rounded-[14px] border-2 transition-[border-color,transform] duration-200 sm:size-[64px]",
                    active
                      ? "border-[#142438] ring-2 ring-[#142438]/15"
                      : "border-[#E3E9EF] hover:border-[#94A3B8]",
                  )}
                >
                  <Image
                    src={col.images[0]?.src ?? "/images/shop/tshirt-blue.webp"}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-contain p-1.5"
                  />
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: col.hex }}
                    className="absolute right-1 bottom-1 size-3 rounded-full ring-1 ring-white shadow-xs"
                  />
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Size picker (sized products only) */}
      {hasVariants && (
        <fieldset ref={sizeSectionRef}>
          <div className="flex items-center justify-between text-[13.5px]">
            <legend className="font-extrabold text-[#142438]">Size</legend>
            <button
              type="button"
              onClick={onJumpToSizeGuide}
              className="inline-flex cursor-pointer items-center gap-1 font-bold text-[#0033B8] hover:underline"
            >
              <span>Size guide</span>
              <LuArrowRight aria-hidden className="size-3.5" />
            </button>
          </div>

          <div
            className={cn(
              "mt-2.5 grid grid-cols-5 gap-2",
              shakeSizes && "pdp-shake",
            )}
          >
            {product.variants!.map((variant) => {
              const disabled = variant.stock <= 0;
              const active = selectedSize === variant.size;
              const lowStock = !disabled && variant.stock <= 3;

              return (
                <div key={variant.size} className="flex flex-col items-center">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={disabled}
                    aria-disabled={disabled}
                    aria-label={
                      disabled
                        ? `${variant.size}, out of stock`
                        : `Size ${variant.size}`
                    }
                    onClick={() => {
                      onSelectSize(variant.size);
                      resetAdded();
                    }}
                    className={cn(
                      "flex h-[50px] w-full items-center justify-center rounded-[12px] border text-[14px] font-bold transition-[background-color,border-color,color] duration-200 sm:h-[52px]",
                      disabled
                        ? "cursor-not-allowed border-[#E6ECF2] bg-[repeating-linear-gradient(-45deg,#F5F7FA,#F5F7FA_6px,#EDF1F5_6px,#EDF1F5_12px)] text-[#9AA6B5] line-through"
                        : active
                          ? "cursor-pointer border-[#142438] bg-[#142438] text-white"
                          : "cursor-pointer border-[#DCE3EA] bg-white text-[#142438] hover:border-[#142438]",
                    )}
                  >
                    {variant.size}
                  </button>
                  {lowStock && (
                    <span className="mt-1 text-[10.5px] font-bold text-[#B86E00]">
                      {variant.stock} left
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <p
            aria-live="polite"
            className={cn(
              "mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold",
              stockTone === "green" && "text-[#146E00]",
              stockTone === "amber" && "text-[#B86E00]",
              stockTone === "grey" && "text-[#64748B]",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-2 rounded-full",
                stockTone === "green" && "bg-[#1B9800]",
                stockTone === "amber" && "bg-[#D99A00]",
                stockTone === "grey" && "bg-[#94A3B8]",
              )}
            />
            {stockLineText}
          </p>
        </fieldset>
      )}

      {/* Personalise radio cards (T-shirts & Trophies only) */}
      {!isQuoteOnly && detail.customisationMode !== "none" && (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="text-[13.5px] font-extrabold text-[#142438]">
            {detail.customisationMode === "engraving"
              ? "Engraving"
              : "Personalise"}
          </legend>

          <label
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-[16px] border-2 p-3.5 transition-colors",
              mode === "plain"
                ? "border-[#0033B8] bg-[#F5F8FF]"
                : "border-[#E3E9EF] bg-white hover:border-[#CBD5E1]",
            )}
          >
            <input
              type="radio"
              name="personalise-mode"
              checked={mode === "plain"}
              onChange={() => {
                setMode("plain");
                resetAdded();
              }}
              className="mt-1 size-4 accent-[#0033B8]"
            />
            <div>
              <p className="text-[14px] font-bold text-[#142438]">
                {detail.customisationMode === "engraving"
                  ? "Plain trophy"
                  : "Plain shirts"}
              </p>
              <p className="mt-0.5 text-[12.5px] text-[#4A5B73]">
                {detail.customisationMode === "engraving"
                  ? "Ships without nameplate text."
                  : "Same shirt, choose how many."}
              </p>
            </div>
          </label>

          <label
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-[16px] border-2 p-3.5 transition-colors",
              mode === "personalise"
                ? "border-[#0033B8] bg-[#F5F8FF]"
                : "border-[#E3E9EF] bg-white hover:border-[#CBD5E1]",
            )}
          >
            <input
              type="radio"
              name="personalise-mode"
              checked={mode === "personalise"}
              onChange={() => {
                setMode("personalise");
                resetAdded();
              }}
              className="mt-1 size-4 accent-[#0033B8]"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <p className="text-[14px] font-bold text-[#142438]">
                  {detail.customisationMode === "engraving"
                    ? "Add engraving text"
                    : "Add names and numbers"}
                </p>
                <span className="text-[12px] font-bold text-[#5A4FCF]">
                  + ₹— <DevTodoChip label="TODO" />
                </span>
              </div>
              <p className="mt-0.5 text-[12.5px] text-[#4A5B73]">
                {detail.customisationMode === "engraving"
                  ? "Up to 3 lines engraved on the base plate."
                  : "A different name and number on each shirt, plus your logo."}
              </p>
            </div>
          </label>

          {/* Names & numbers panel */}
          {isNamesMode && (
            <div className="pdp-fade-in rounded-[18px] border border-[#DCE3EA] bg-[#F8FAFC] p-3.5">
              <div className="flex flex-col gap-2">
                {rows.map((row, idx) => {
                  const isBad = invalidRowIds.includes(row.id);
                  return (
                    <div
                      key={row.id}
                      className={cn(
                        "grid grid-cols-[24px_1fr_68px_74px_32px] items-center gap-1.5 rounded-[12px] bg-white p-1.5 ring-1 transition-colors",
                        isBad ? "ring-[#E6222E]" : "ring-[#E3E9EF]",
                      )}
                    >
                      <span className="text-center text-[11.5px] font-bold text-[#8A96A5] tabular-nums">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        maxLength={12}
                        aria-label={`Shirt ${idx + 1} name`}
                        placeholder="NAME"
                        value={row.name}
                        onChange={(e) => {
                          const val = e.target.value.toUpperCase();
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, name: val } : r,
                            ),
                          );
                          setInvalidRowIds((prev) =>
                            prev.filter((id) => id !== row.id),
                          );
                          resetAdded();
                        }}
                        className="h-9 min-w-0 rounded-[8px] px-2 text-[12.5px] font-bold text-[#142438] uppercase outline-none placeholder:text-[#94A3B8]"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={2}
                        aria-label={`Shirt ${idx + 1} number`}
                        placeholder="NO."
                        value={row.number}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 2);
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, number: val } : r,
                            ),
                          );
                          setInvalidRowIds((prev) =>
                            prev.filter((id) => id !== row.id),
                          );
                          resetAdded();
                        }}
                        className="h-9 w-full rounded-[8px] border border-[#EDF1F5] px-2 text-center text-[12.5px] font-bold text-[#142438] tabular-nums outline-none"
                      />
                      <select
                        aria-label={`Shirt ${idx + 1} size`}
                        value={row.size}
                        onChange={(e) => {
                          const sz = e.target.value as ShopSize;
                          setRows((prev) =>
                            prev.map((r) =>
                              r.id === row.id ? { ...r, size: sz } : r,
                            ),
                          );
                          resetAdded();
                        }}
                        className="h-9 rounded-[8px] border border-[#EDF1F5] bg-white px-1 text-[12px] font-bold text-[#142438] outline-none"
                      >
                        {(["S", "M", "L", "XL", "XXL"] as const).map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={rows.length === 1}
                        aria-label={`Remove shirt ${idx + 1}`}
                        onClick={() => {
                          setRows((prev) => prev.filter((r) => r.id !== row.id));
                          resetAdded();
                        }}
                        className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-[#8A96A5] hover:bg-[#FEF2F2] hover:text-[#E6222E] disabled:opacity-30"
                      >
                        <LuTrash2 aria-hidden className="size-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                {rows.length < 50 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setRows((prev) => [
                        ...prev,
                        {
                          id: `r-${++rowSeq}`,
                          name: "",
                          number: "",
                          size: selectedSize ?? "M",
                        },
                      ]);
                      resetAdded();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-bold text-[#0033B8] hover:underline"
                  >
                    <LuPlus aria-hidden className="size-3.5" />
                    <span>Add another shirt</span>
                  </button>
                ) : (
                  <Link
                    href={`/contact?type=bulk-merch&product=${encodeURIComponent(product.slug)}`}
                    className="text-[12.5px] font-bold text-[#0033B8] hover:underline"
                  >
                    For more than 50 shirts, ask for a bulk quote →
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => setPasteOpen((o) => !o)}
                  className="cursor-pointer text-[12.5px] font-bold text-[#4A5B73] hover:text-[#142438] hover:underline"
                >
                  Paste a list
                </button>
              </div>

              {pasteOpen && (
                <div className="mt-2.5 rounded-[12px] border border-[#DCE3EA] bg-white p-2.5">
                  <textarea
                    rows={3}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder={"SHARMA, 10, M\nPRIYA, 18, S"}
                    className="w-full resize-none text-[12.5px] text-[#142438] outline-none placeholder:text-[#94A3B8]"
                  />
                  <button
                    type="button"
                    onClick={handlePasteApply}
                    className="mt-2 inline-flex h-8 cursor-pointer items-center rounded-full bg-[#142438] px-3.5 text-[12px] font-bold text-white"
                  >
                    Add pasted rows
                  </button>
                </div>
              )}

              {/* Optional logo upload (client-side preview until UploadThing wiring) */}
              <div className="mt-3 border-t border-[#E6ECF2] pt-3">
                <p className="text-[12px] font-bold text-[#142438]">
                  Logo on the chest (optional)
                </p>
                <label className="mt-1.5 flex cursor-pointer items-center gap-3 rounded-[12px] border border-dashed border-[#CBD5E1] bg-white px-3 py-2.5 text-[12.5px] text-[#4A5B73] hover:border-[#0033B8]">
                  <input
                    type="file"
                    accept=".png,.svg,image/png,image/svg+xml"
                    onChange={handleLogoChange}
                    className="sr-only"
                  />
                  {logoPreview ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={logoPreview}
                        alt="Uploaded logo preview"
                        className="size-8 rounded object-contain"
                      />
                      <span className="truncate font-semibold text-[#142438]">
                        {logoName}
                      </span>
                    </>
                  ) : (
                    <>
                      <LuUpload aria-hidden className="size-4 text-[#0033B8]" />
                      <span>Upload PNG or SVG (max 5 MB)</span>
                    </>
                  )}
                </label>
                {logoError && (
                  <p className="mt-1 text-[11.5px] font-semibold text-[#E6222E]">
                    {logoError}
                  </p>
                )}
              </div>

              <p className="mt-3 rounded-[10px] bg-[#FFF8DB] px-3 py-2 text-[11.5px] leading-snug text-[#6B4F00]">
                Made to order: printed after you pay. Returns only if faulty{" "}
                <DevTodoChip label="TODO policy" /> · Ships in{" "}
                <DevTodoChip label="TODO days" />
              </p>
            </div>
          )}

          {/* Trophy engraving panel */}
          {isEngravingMode && (
            <div className="pdp-fade-in rounded-[18px] border border-[#DCE3EA] bg-[#F8FAFC] p-3.5">
              <div className="flex flex-col gap-2">
                {engravingLines.map((line, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={30}
                    aria-label={`Engraving line ${idx + 1}`}
                    placeholder={`Line ${idx + 1} (max 30 characters)`}
                    value={line}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEngravingLines((prev) =>
                        prev.map((item, i) => (i === idx ? val : item)),
                      );
                      resetAdded();
                    }}
                    className="h-10 rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13px] font-medium text-[#142438] outline-none focus:border-[#0033B8]"
                  />
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {ENGRAVING_FONTS.map((font) => (
                  <button
                    key={font}
                    type="button"
                    onClick={() => setEngravingFont(font)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1 text-[12px] font-bold transition-colors",
                      engravingFont === font
                        ? "border-[#142438] bg-[#142438] text-white"
                        : "border-[#DCE3EA] bg-white text-[#4A5B73]",
                    )}
                  >
                    {font}
                  </button>
                ))}
              </div>
            </div>
          )}
        </fieldset>
      )}

      {/* Quantity stepper (shown when plain mode & online) */}
      {!isQuoteOnly && !allOutOfStock && !isNamesMode && (
        <div>
          <p className="text-[13.5px] font-extrabold text-[#142438]">Quantity</p>
          <div className="mt-2 inline-flex h-[44px] items-center overflow-hidden rounded-full border border-[#DCE3EA] bg-white">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => {
                setQty((q) => Math.max(1, q - 1));
                resetAdded();
              }}
              className="inline-flex size-[44px] cursor-pointer items-center justify-center text-[#142438] hover:bg-[#F5F7FA]"
            >
              <LuMinus aria-hidden className="size-4" />
            </button>
            <span className="min-w-[40px] text-center text-[14.5px] font-extrabold text-[#142438] tabular-nums">
              {effectiveQty}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => {
                setQty((q) => Math.min(50, q + 1));
                resetAdded();
              }}
              className="inline-flex size-[44px] cursor-pointer items-center justify-center text-[#142438] hover:bg-[#F5F7FA]"
            >
              <LuPlus aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* Error message */}
      {errorMsg && (
        <p role="alert" className="text-[13px] font-bold text-[#E6222E]">
          {errorMsg}
        </p>
      )}

      {/* Primary actions */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        {isQuoteOnly ? (
          <Link
            href={`/contact?type=shop&product=${encodeURIComponent(product.slug)}`}
            className="inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-full border-2 border-[#0033B8] bg-white px-6 text-[15px] font-extrabold text-[#0033B8] transition-colors hover:bg-[#0033B8] hover:text-white"
          >
            <span>Get a quote</span>
            <LuArrowRight aria-hidden className="size-4" />
          </Link>
        ) : allOutOfStock ? (
          <button
            ref={addBtnRef}
            type="button"
            disabled
            className="inline-flex h-[54px] w-full cursor-not-allowed items-center justify-center rounded-full bg-[#EEF2F6] px-6 text-[15px] font-extrabold text-[#8A96A5]"
          >
            Out of stock
          </button>
        ) : (
          <>
            <button
              ref={addBtnRef}
              type="button"
              onClick={() => handleAdd("cart")}
              className={cn(
                "inline-flex h-[54px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[15px] font-extrabold transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-offset-2",
                added
                  ? "bg-[#E8F5E3] text-[#146E00] focus-visible:outline-[#1B9800]"
                  : "bg-[#1B9800] text-white hover:bg-[#157A00] focus-visible:outline-[#1B9800]",
              )}
            >
              {added ? (
                <>
                  <LuCheck aria-hidden className="size-4.5" strokeWidth={2.6} />
                  <span>Added to cart</span>
                </>
              ) : (
                <>
                  <LuShoppingCart aria-hidden className="size-4.5" />
                  <span>{addButtonLabel}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleAdd("buy")}
              className="inline-flex h-[54px] flex-1 cursor-pointer items-center justify-center rounded-full bg-[#142438] px-6 text-[15px] font-extrabold text-white transition-colors hover:bg-[#0B1626]"
            >
              Buy now
            </button>
          </>
        )}
      </div>

      {/* Pincode delivery check (hidden for quote-only) */}
      {!isQuoteOnly && (
        <div className="rounded-[16px] border border-[#E6ECF2] bg-white p-3.5">
          <p className="text-[13px] font-extrabold text-[#142438]">Delivery</p>
          {checkedPin ? (
            <div className="mt-2">
              <div className="flex items-center justify-between gap-2 text-[13.5px]">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#142438]">
                  <LuMapPin aria-hidden className="size-4 text-[#0033B8]" />
                  {checkedPin} · {cityLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCheckedPin("");
                    savePincode("");
                  }}
                  className="cursor-pointer text-[12.5px] font-bold text-[#0033B8] hover:underline"
                >
                  Change
                </button>
              </div>
              <ul className="mt-2.5 flex flex-col gap-1 text-[12.5px] text-[#4A5B73]">
                <li>
                  Delivery estimate for {checkedPin}{" "}
                  <DevTodoChip label="TODO ETA" />
                </li>
                <li>Cash on delivery available</li>
                <li>
                  Shipping: shown at checkout <DevTodoChip label="TODO" />
                </li>
              </ul>
            </div>
          ) : (
            <form onSubmit={handleCheckPin} className="mt-2 flex gap-2">
              <label className="flex h-10 flex-1 items-center gap-2 rounded-full border border-[#DCE3EA] bg-[#F8FAFC] px-3.5 focus-within:border-[#0033B8]">
                <LuMapPin aria-hidden className="size-4 text-[#8A96A5]" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  aria-label="Enter your pincode"
                  placeholder="Enter your pincode"
                  value={pincodeInput}
                  onChange={(e) =>
                    setPincodeInput(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="w-full bg-transparent text-[13.5px] font-medium text-[#142438] outline-none placeholder:text-[#8A96A5]"
                />
              </label>
              <button
                type="submit"
                className="inline-flex h-10 cursor-pointer items-center rounded-full bg-[#142438] px-5 text-[13px] font-bold text-white hover:bg-[#0033B8]"
              >
                Check
              </button>
            </form>
          )}
          {pinError && (
            <p className="mt-1.5 text-[12px] font-semibold text-[#E6222E]">
              {pinError}
            </p>
          )}
        </div>
      )}

      <p className="-mt-2 text-[12.5px] text-[#64748B]">
        Have a coupon? Apply it at checkout.
      </p>

      {/* Bulk quote ink card */}
      <div className="flex items-center justify-between gap-4 rounded-[18px] bg-[#142438] px-4 py-3.5 text-white">
        <div className="flex items-center gap-3">
          <div aria-hidden="true" className="hidden items-end gap-0.5 sm:flex">
            {["#0033B8", "#FFCC0D", "#E6222E"].map((bg, i) => (
              <svg
                key={bg}
                viewBox="0 0 40 42"
                className={i === 1 ? "h-9 w-8" : "h-7 w-6"}
              >
                <path
                  d="M11 5L3 10L6 20L11 17V37H29V17L34 20L37 10L29 5L24 4C22 7 18 7 16 4L11 5Z"
                  fill={bg}
                />
              </svg>
            ))}
          </div>
          <div>
            <p className="text-[13.5px] font-extrabold leading-tight">
              Kitting out a whole team?
            </p>
            <p className="mt-0.5 text-[12px] text-white/75">
              One quote for the full squad.
            </p>
          </div>
        </div>
        <Link
          href={`/contact?type=bulk-merch&product=${encodeURIComponent(product.slug)}`}
          className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-[#FFCC0D] px-4 text-[12.5px] font-extrabold text-[#142438] hover:bg-[#F2C000]"
        >
          <span>Bulk quote</span>
          <LuArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>

      {/* 2x2 trust grid */}
      <div className="grid grid-cols-2 gap-2.5 text-[12.5px] font-semibold text-[#142438]">
        <div className="flex items-center gap-2 rounded-[12px] border border-[#EDF1F5] bg-[#F8FAFC] px-3 py-2.5">
          <LuCreditCard aria-hidden className="size-4 shrink-0 text-[#0033B8]" />
          <span>Cash on delivery</span>
        </div>
        <div className="flex items-center gap-2 rounded-[12px] border border-[#EDF1F5] bg-[#F8FAFC] px-3 py-2.5">
          <LuShieldCheck aria-hidden className="size-4 shrink-0 text-[#0033B8]" />
          <span>Secure payment</span>
        </div>
        <div className="flex items-center gap-2 rounded-[12px] border border-[#EDF1F5] bg-[#F8FAFC] px-3 py-2.5">
          <LuFileText aria-hidden className="size-4 shrink-0 text-[#0033B8]" />
          <span>
            GST invoice <DevTodoChip label="TODO" />
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-[12px] border border-[#EDF1F5] bg-[#F8FAFC] px-3 py-2.5">
          <LuRotateCcw aria-hidden className="size-4 shrink-0 text-[#0033B8]" />
          <span>
            Returns <DevTodoChip label="TODO" />
          </span>
        </div>
      </div>
    </div>
  );
}

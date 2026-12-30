"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  LuAward,
  LuDroplets,
  LuFlame,
  LuPlus,
  LuRuler,
  LuShieldCheck,
  LuShirt,
  LuShoppingCart,
  LuSparkles,
  LuSun,
  LuTruck,
  LuWaves,
  LuWrench,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { isCustomerLoggedIn } from "@/lib/checkout-session";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import {
  addGuestCartItemsBatch,
  recordRecentlyViewed,
} from "../../cart-store";
import type {
  ShopCareKey,
  ShopColourOption,
  ShopHighlight,
  ShopProductDetail,
  ShopSize,
} from "../../types";
import { DevTodoChip } from "./dev-todo-chip";
import { ItemBuyBox, type LivePersonalisePreview } from "./item-buy-box";
import { ItemReviews } from "./item-reviews";
import { ProductGallery } from "./product-gallery";
import { ShopItemCard } from "./shop-item-card";

const HIGHLIGHT_ICONS: Record<ShopHighlight["icon"], React.ElementType> = {
  drop: LuDroplets,
  print: LuShirt,
  ruler: LuRuler,
  truck: LuTruck,
  award: LuAward,
  shield: LuShieldCheck,
};

const CARE_META: Record<
  ShopCareKey,
  { label: string; Icon: React.ElementType }
> = {
  wash30: { label: "Machine wash cold, 30°", Icon: LuWaves },
  noBleach: { label: "Do not bleach", Icon: LuDroplets },
  noIronPrint: { label: "Do not iron on the print", Icon: LuFlame },
  dryShade: { label: "Dry in shade", Icon: LuSun },
  wipeSoft: { label: "Wipe with a soft dry cloth", Icon: LuSparkles },
  keepDry: { label: "Keep away from moisture", Icon: LuDroplets },
  noHarshChem: { label: "Avoid harsh chemicals", Icon: LuShieldCheck },
  tightenBolts: { label: "Check bolts periodically", Icon: LuWrench },
};

type ProductDetailViewProps = {
  detail: ShopProductDetail;
};

export function ProductDetailView({ detail }: ProductDetailViewProps) {
  const router = useRouter();
  const { product } = detail;
  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const isQuoteOnly = product.purchaseEligibility === "quote";
  const allOutOfStock = hasVariants
    ? product.variants!.every((v) => v.stock <= 0)
    : typeof product.stock === "number" && product.stock <= 0;

  const [selectedColour, setSelectedColour] = useState<ShopColourOption>(
    detail.colourOptions[0],
  );
  const [selectedSize, setSelectedSize] = useState<ShopSize | null>(null);
  const [livePreview, setLivePreview] = useState<LivePersonalisePreview>({});
  const [externalAddSignal, setExternalAddSignal] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  // Sticky section bar + mobile sticky buy bar visibility
  const buyBoxRef = useRef<HTMLDivElement>(null);
  const sizeSectionRef = useRef<HTMLFieldSetElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const [showSectionBar, setShowSectionBar] = useState(false);
  const [showMobileBar, setShowMobileBar] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState("overview");

  // Often ordered together selection state
  const [bundleChecked, setBundleChecked] = useState<Record<string, boolean>>(
    () =>
      Object.fromEntries(detail.orderedTogether.map((item) => [item.id, true])),
  );

  // Record product in Recently Viewed on mount.
  useEffect(() => {
    recordRecentlyViewed(product);
  }, [product]);

  // Combined gallery images (colour-specific + shared lifestyle).
  const galleryImages = useMemo(
    () => [...selectedColour.images, ...detail.sharedImages],
    [selectedColour, detail.sharedImages],
  );

  const sectionTabs = useMemo(() => {
    const list: { id: string; label: string }[] = [
      { id: "overview", label: "Overview" },
      { id: "specifications", label: "Specifications" },
    ];
    if (detail.sizeChart && detail.sizeChart.length > 0) {
      list.push({ id: "size-guide", label: "Size guide" });
    }
    list.push(
      { id: "care", label: "Care" },
      { id: "reviews", label: "Reviews" },
      { id: "faqs", label: "FAQs" },
    );
    return list;
  }, [detail.sizeChart]);

  // Observe buy box & main Add to cart button for sticky bars.
  useEffect(() => {
    const buyEl = buyBoxRef.current;
    const btnEl = addBtnRef.current;
    const observers: IntersectionObserver[] = [];

    if (buyEl) {
      const io = new IntersectionObserver(
        ([entry]) => setShowSectionBar(!entry.isIntersecting),
        { threshold: 0, rootMargin: "-68px 0px 0px 0px" },
      );
      io.observe(buyEl);
      observers.push(io);
    }

    if (btnEl) {
      const io = new IntersectionObserver(
        ([entry]) => setShowMobileBar(!entry.isIntersecting),
        { threshold: 0 },
      );
      io.observe(btnEl);
      observers.push(io);
    }

    return () => observers.forEach((io) => io.disconnect());
  }, []);

  // Scroll-spy for section bar tabs.
  useEffect(() => {
    const els = sectionTabs
      .map((t) => document.getElementById(t.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveSectionId(visible.target.id);
        }
      },
      { rootMargin: "-140px 0px -60% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sectionTabs]);

  function scrollToId(id: string) {
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }

  function handleMiniAdd() {
    if (hasVariants && !selectedSize) {
      sizeSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }
    setExternalAddSignal((n) => n + 1);
  }

  const selectedBundleItems = detail.orderedTogether.filter(
    (item) => bundleChecked[item.id] && item.purchaseEligibility === "online",
  );
  const bundleTotal = selectedBundleItems.reduce(
    (sum, item) => sum + item.price,
    0,
  );

  function handleBundleAdd() {
    // PRD S2: Add to cart asks a logged-out visitor to log in, then returns to the same product.
    if (!isCustomerLoggedIn()) {
      const returnTo = routes.public.shopItem(product.category, product.slug);
      router.push(
        `${routes.public.login}?next=${encodeURIComponent(returnTo)}`,
      );
      return;
    }
    const entries = selectedBundleItems.map((item) => ({
      product: item,
      size:
        item.id === product.id && selectedSize
          ? selectedSize
          : item.variants?.find((v) => v.stock > 0)?.size,
    }));
    addGuestCartItemsBatch(entries);
  }

  return (
    <div className="bg-white pb-24 lg:pb-20">
      <div className="mx-auto max-w-[1440px] lg:px-14">
        {/* 01 Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="px-3 pt-4 pb-3 text-[13px] text-[#64748B] sm:px-4 lg:px-0 lg:pt-5 lg:pb-4"
        >
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={routes.home} className="hover:text-[#0033B8] hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={routes.public.shop}
                className="hover:text-[#0033B8] hover:underline"
              >
                Shop
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={routes.public.shopCategory(product.category)}
                className="hover:text-[#0033B8] hover:underline"
              >
                {product.categoryLabel === "T-shirt"
                  ? "T-shirts"
                  : product.categoryLabel === "Trophy"
                    ? "Trophies"
                    : "Furniture"}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`${routes.public.shopCategory(product.category)}?type=${encodeURIComponent(product.typeSlug)}`}
                className="hover:text-[#0033B8] hover:underline"
              >
                {detail.typeLabel}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-bold text-[#142438]">
              {product.name}
            </li>
          </ol>
        </nav>

        {/* 02 Gallery + Buy box */}
        <div
          ref={buyBoxRef}
          className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_480px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_500px]"
        >
          <div className="lg:sticky lg:top-[84px] lg:self-start">
            <div className="pdp-fade-in">
              <ProductGallery
                images={galleryImages}
                bgTint={selectedColour.tint}
                productName={product.name}
                tag={product.tag}
                colourKey={selectedColour.key}
                colourName={selectedColour.name}
                colourHex={selectedColour.hex}
                model3d={detail.model3d}
                previewName={livePreview.name}
                previewNumber={livePreview.number}
                previewLogoUrl={livePreview.logoUrl}
                previewEngravingLines={livePreview.engravingLines}
              />
            </div>
          </div>

          <div
            className="pdp-fade-in"
            style={{ animationDelay: "90ms" }}
          >
            <ItemBuyBox
              detail={detail}
              selectedColour={selectedColour}
              onSelectColour={setSelectedColour}
              selectedSize={selectedSize}
              onSelectSize={setSelectedSize}
              onJumpToSizeGuide={() => scrollToId("size-guide")}
              onJumpToReviews={() => scrollToId("reviews")}
              sizeSectionRef={sizeSectionRef}
              addBtnRef={addBtnRef}
              externalAddSignal={externalAddSignal}
              onPreviewChange={setLivePreview}
            />
          </div>
        </div>

        {/* 03 Highlights (4 tiles) */}
        <section
          aria-label="Product highlights"
          className="mt-10 px-3 sm:px-4 lg:mt-14 lg:px-0"
        >
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {detail.highlights.map((hl) => {
              const Icon = HIGHLIGHT_ICONS[hl.icon];
              return (
                <div
                  key={hl.title}
                  className="rounded-[18px] border border-[#E6ECF2] bg-[#F8FAFC] p-4 sm:p-5"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-[12px] bg-white text-[#0033B8] shadow-xs"
                  >
                    <Icon className="size-5" />
                  </span>
                  <h2 className="mt-3 text-[15px] font-extrabold text-[#142438]">
                    {hl.title}
                  </h2>
                  <p className="mt-1 text-[13px] leading-snug text-[#4A5B73]">
                    {hl.text}
                    {hl.todoLabel && <DevTodoChip label={hl.todoLabel} />}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 04 Desktop sticky section bar */}
      {showSectionBar && (
        <div className="pdp-bar-in sticky top-[60px] z-30 mt-10 hidden border-y border-[#E6ECF2] bg-white/95 backdrop-blur-md lg:block">
          <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between gap-6 px-14">
            <nav
              aria-label="Product sections"
              className="flex h-full items-center gap-6"
            >
              {sectionTabs.map((tab) => {
                const active = activeSectionId === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => scrollToId(tab.id)}
                    className={cn(
                      "relative flex h-full cursor-pointer items-center text-[14px] font-bold transition-colors",
                      active
                        ? "text-[#142438]"
                        : "text-[#64748B] hover:text-[#142438]",
                    )}
                  >
                    <span>{tab.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-[#0033B8]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-3">
              <div className="relative size-10 shrink-0 overflow-hidden rounded-[10px] bg-[#F5F7FA]">
                <Image
                  src={selectedColour.images[0]?.src ?? product.images[0] ?? "/images/photos/polo-blue.webp"}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-contain p-1"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-extrabold text-[#142438]">
                  {product.name}
                </p>
                <p className="truncate text-[11.5px] text-[#64748B]">
                  {selectedColour.name} ·{" "}
                  {hasVariants
                    ? selectedSize
                      ? `Size ${selectedSize}`
                      : "Choose a size"
                    : "In stock"}{" "}
                  · {isQuoteOnly ? "Quote" : formatInr(product.price)}
                </p>
              </div>
              {!isQuoteOnly && !allOutOfStock && (
                <button
                  type="button"
                  onClick={handleMiniAdd}
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#1B9800] px-5 text-[13px] font-bold text-white hover:bg-[#157A00]"
                >
                  <LuShoppingCart aria-hidden className="size-3.5" />
                  <span>Add to cart</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Content sections below buy box */}
      <div className="mx-auto mt-14 flex max-w-[1440px] flex-col gap-16 px-3 sm:px-4 lg:mt-16 lg:gap-20 lg:px-14">
        {/* 05 Overview */}
        <section
          id="overview"
          aria-label="Product overview"
          className="scroll-mt-[140px] flex flex-col gap-12 lg:gap-16"
        >
          {detail.overview.map((block, idx) => {
            const imageLeft = idx % 2 === 0;
            return (
              <div
                key={block.title}
                className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-14"
              >
                <div
                  style={{ backgroundColor: block.imageBg }}
                  className={cn(
                    "relative h-[280px] overflow-hidden rounded-[24px] sm:h-[380px]",
                    !imageLeft && "lg:order-2",
                  )}
                >
                  <Image
                    src={block.image}
                    alt={block.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 620px"
                    className={cn(
                      "transition-transform duration-700 hover:scale-104",
                      block.eyebrow === "FABRIC"
                        ? "object-cover"
                        : "object-contain p-8",
                    )}
                  />
                </div>

                <div className={cn(!imageLeft && "lg:order-1")}>
                  <p
                    style={{ color: block.eyebrowColor }}
                    className="text-[11.5px] font-extrabold tracking-[0.14em] uppercase"
                  >
                    {block.eyebrow}
                  </p>
                  <h2 className="mt-2 text-[28px] leading-[1.12] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[38px]">
                    {block.title}
                  </h2>
                  <p className="mt-3 max-w-[500px] text-[15.5px] leading-[1.6] text-[#4A5B73]">
                    {block.text}
                  </p>
                  {block.note && (
                    <p className="mt-3 text-[13px] font-medium text-[#64748B]">
                      {block.note}
                      {block.noteTodo && <DevTodoChip label={block.noteTodo} />}
                    </p>
                  )}
                  {block.chips && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {block.chips.map((chip) => (
                        <span
                          key={chip.label}
                          className="inline-flex items-center rounded-full border border-[#DCE3EA] bg-[#F8FAFC] px-3 py-1 text-[12.5px] font-semibold text-[#142438]"
                        >
                          {chip.label}
                          {chip.todoLabel && (
                            <DevTodoChip label={chip.todoLabel} />
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* 06 Specifications */}
        <section
          id="specifications"
          aria-labelledby="specs-heading"
          className="scroll-mt-[140px]"
        >
          <h2
            id="specs-heading"
            className="text-[24px] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
          >
            Specifications.{" "}
            <span className="font-semibold text-[#8A96A5]">
              Everything printed on the label.
            </span>
          </h2>

          <div className="mt-5 overflow-hidden rounded-[20px] border border-[#E6ECF2]">
            <table className="w-full text-left text-[14px]">
              <tbody className="divide-y divide-[#E6ECF2]">
                {detail.specs.map((row) => (
                  <tr key={row.label}>
                    <th
                      scope="row"
                      className="w-[40%] bg-[#F5F7FA] px-4 py-3 font-bold text-[#4A5B73] sm:w-[280px] sm:px-6"
                    >
                      {row.label}
                    </th>
                    <td className="bg-white px-4 py-3 font-semibold text-[#142438] sm:px-6">
                      {row.value}
                      {row.todoLabel && <DevTodoChip label={row.todoLabel} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 07 Size guide (T-shirts only) */}
        {detail.sizeChart && detail.sizeChart.length > 0 && (
          <section
            id="size-guide"
            aria-labelledby="size-guide-heading"
            className="scroll-mt-[140px]"
          >
            <h2
              id="size-guide-heading"
              className="text-[24px] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
            >
              Size guide.{" "}
              <span className="font-semibold text-[#8A96A5]">
                Your size is highlighted.
              </span>
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="overflow-hidden rounded-[20px] border border-[#E6ECF2]">
                <table className="w-full text-center text-[14px]">
                  <thead className="bg-[#142438] text-white">
                    <tr>
                      <th className="px-4 py-3 font-bold">Size</th>
                      <th className="px-4 py-3 font-bold">Chest (in)</th>
                      <th className="px-4 py-3 font-bold">Length (in)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6ECF2]">
                    {detail.sizeChart.map((row) => {
                      const active = selectedSize === row.size;
                      return (
                        <tr
                          key={row.size}
                          className={cn(
                            active
                              ? "bg-[#EEF3FD] font-extrabold text-[#0033B8]"
                              : "bg-white text-[#142438]",
                          )}
                        >
                          <td className="px-4 py-3 font-extrabold">
                            {row.size}
                          </td>
                          <td className="px-4 py-3 tabular-nums">{row.chest}</td>
                          <td className="px-4 py-3 tabular-nums">
                            {row.length}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="h-fit rounded-[20px] border border-[#E6ECF2] bg-[#F8FAFC] p-5 sm:p-6">
                <h3 className="text-[16px] font-extrabold text-[#142438]">
                  How to measure
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#4A5B73]">
                  Chest: around the fullest part, under the arms. Length: from
                  the top of the shoulder to the bottom hem. Between two sizes?
                  Pick the bigger one.
                </p>
                <p className="mt-3 rounded-[10px] bg-[#FFF8DB] px-3 py-2 text-[12px] text-[#6B4F00]">
                  Numbers above are samples{" "}
                  <DevTodoChip label="TODO real chart" />
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 08 Care */}
        <section
          id="care"
          aria-labelledby="care-heading"
          className="scroll-mt-[140px]"
        >
          <h2
            id="care-heading"
            className="text-[24px] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
          >
            Care.{" "}
            <span className="font-semibold text-[#8A96A5]">
              So the finish lasts.
            </span>
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {detail.care.map((key) => {
              const { label, Icon } = CARE_META[key];
              return (
                <div
                  key={key}
                  className="flex items-center gap-3 rounded-[16px] border border-[#E6ECF2] bg-[#F8FAFC] p-4"
                >
                  <Icon
                    aria-hidden
                    className="size-5 shrink-0 text-[#4A5B73]"
                  />
                  <span className="text-[13.5px] font-bold text-[#142438]">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 09 Reviews */}
        <ItemReviews
          reviews={detail.reviews}
          productLabel={product.categoryLabel}
        />

        {/* 10 FAQs */}
        <section
          id="faqs"
          aria-labelledby="faqs-heading"
          className="scroll-mt-[140px]"
        >
          <h2
            id="faqs-heading"
            className="text-[24px] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
          >
            FAQs.{" "}
            <span className="font-semibold text-[#8A96A5]">
              About this {product.categoryLabel.toLowerCase()}.
            </span>
          </h2>

          <div className="mt-5 flex max-w-[820px] flex-col gap-2.5">
            {detail.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  className={cn(
                    "overflow-hidden rounded-[16px] border transition-colors",
                    isOpen
                      ? "border-[#DCE3EA] bg-white shadow-sm"
                      : "border-transparent bg-[#F5F7FA]",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-[15px] font-bold text-[#142438] sm:text-[16px]">
                      {faq.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,color] duration-250",
                        isOpen
                          ? "rotate-45 border-[#142438] bg-[#142438] text-white"
                          : "border-[#DCE3EA] bg-white text-[#142438]",
                      )}
                    >
                      <LuPlus className="size-4" />
                    </span>
                  </button>

                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-250 ease-out",
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-4 text-[14.5px] leading-relaxed text-[#4A5B73]">
                        {faq.a}
                        {faq.todoLabel && (
                          <DevTodoChip label={faq.todoLabel} />
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 11 Often ordered together */}
        {detail.orderedTogether.length >= 2 && (
          <section aria-labelledby="ordered-together-heading">
            <h2
              id="ordered-together-heading"
              className="text-[24px] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
            >
              Often ordered together.{" "}
              <span className="font-semibold text-[#8A96A5]">
                Complete your kit or event setup.
              </span>
            </h2>

            <div className="mt-5 flex flex-col gap-5 rounded-[24px] border border-[#E6ECF2] bg-white p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                {detail.orderedTogether.map((item, idx) => {
                  const checked = Boolean(bundleChecked[item.id]);
                  const isQuote = item.purchaseEligibility === "quote";
                  return (
                    <div key={item.id} className="flex items-center gap-3">
                      {idx > 0 && (
                        <span
                          aria-hidden="true"
                          className="text-[20px] font-bold text-[#94A3B8]"
                        >
                          +
                        </span>
                      )}
                      <label className="relative flex w-[138px] cursor-pointer flex-col rounded-[16px] border border-[#E6ECF2] bg-[#F8FAFC] p-2.5 sm:w-[154px]">
                        <input
                          type="checkbox"
                          disabled={isQuote}
                          checked={checked && !isQuote}
                          onChange={(e) =>
                            setBundleChecked((prev) => ({
                              ...prev,
                              [item.id]: e.target.checked,
                            }))
                          }
                          className="absolute top-2.5 right-2.5 z-10 size-4 accent-[#0033B8]"
                        />
                        <div
                          style={{ backgroundColor: item.tint }}
                          className="relative h-[96px] w-full overflow-hidden rounded-[12px]"
                        >
                          <Image
                            src={item.images[0] ?? "/images/photos/trophy-cup.webp"}
                            alt={item.name}
                            fill
                            sizes="140px"
                            className="object-contain p-2.5"
                          />
                        </div>
                        <p className="mt-2 truncate text-[12.5px] font-bold text-[#142438]">
                          {idx === 0 ? "This item" : item.name}
                        </p>
                        <p className="text-[12.5px] font-extrabold text-[#142438] tabular-nums">
                          {isQuote ? "Quote" : formatInr(item.price)}
                        </p>
                      </label>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col items-start gap-2 lg:min-w-[220px]">
                <p className="text-[13px] text-[#64748B]">
                  Total for {selectedBundleItems.length}{" "}
                  {selectedBundleItems.length === 1 ? "item" : "items"}
                </p>
                <p className="text-[28px] leading-none font-extrabold text-[#142438] tabular-nums">
                  {formatInr(bundleTotal)}
                </p>
                <button
                  type="button"
                  disabled={selectedBundleItems.length === 0}
                  onClick={handleBundleAdd}
                  className="mt-1 inline-flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B9800] px-6 text-[14px] font-extrabold text-white transition-colors hover:bg-[#157A00] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LuShoppingCart aria-hidden className="size-4" />
                  <span>Add {selectedBundleItems.length} to cart</span>
                </button>
                <p className="text-[11.5px] text-[#8A96A5]">
                  Sizes and engraving are chosen next.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 12 You may also like */}
        {detail.relatedProducts.length > 0 && (
          <section aria-labelledby="you-may-like-heading">
            <h2
              id="you-may-like-heading"
              className="text-[24px] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
            >
              You may also like.{" "}
              <span className="font-semibold text-[#8A96A5]">
                Other items teams pick.
              </span>
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {detail.relatedProducts.map((item) => (
                <ShopItemCard key={item.id} product={item} className="h-full" />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile sticky bottom buy bar */}
      {showMobileBar && !isQuoteOnly && (
        <div className="pdp-mobile-bar fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-[#E3E9EF] bg-white/95 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="min-w-0">
            <p className="text-[11.5px] font-semibold text-[#64748B]">
              {hasVariants
                ? selectedSize
                  ? `Size ${selectedSize}`
                  : "Choose a size"
                : selectedColour.name}
            </p>
            <p className="text-[18px] leading-tight font-extrabold text-[#142438] tabular-nums">
              {formatInr(product.price)}
            </p>
          </div>
          <button
            type="button"
            disabled={allOutOfStock}
            onClick={handleMiniAdd}
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B9800] px-6 text-[14px] font-extrabold text-white disabled:opacity-50"
          >
            {allOutOfStock ? "Out of stock" : "Add to cart"}
          </button>
        </div>
      )}
    </div>
  );
}

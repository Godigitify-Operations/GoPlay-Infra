"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  LuArrowRight,
  LuCheck,
  LuChevronDown,
  LuLock,
  LuPackage,
} from "react-icons/lu";

import {
  contactFormCopy,
  contactNeedOptions,
  contactPlaceOptions,
  type ContactNeedId,
  type ContactPlaceId,
} from "@/content/contact";
import { enquiryCopy } from "@/content/en/enquiries";
import { cn } from "@/lib/utils";

import {
  animateSuccessCard,
  crossfadePlaceholder,
  popChipCheck,
  shakeField,
} from "./motion/form-motion";

const inrNum = new Intl.NumberFormat("en-IN");

function formatSlugLabel(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === "basketball") return "Basketball";
  if (cleaned === "tennis") return "Tennis";
  if (cleaned === "pickleball") return "Pickleball";
  if (cleaned === "football") return "Football";
  if (cleaned === "box-cricket") return "Box cricket";
  if (cleaned === "playground") return "Playground";
  return cleaned
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

type PrefillData = {
  need?: ContactNeedId;
  size?: string;
  plannerBanner?: string;
  coloursBanner?: string;
  itemBanner?: string;
  message?: string;
  hasQuoteIntent: boolean;
};

function QueryPrefillReader({
  onPrefill,
}: {
  onPrefill: (data: PrefillData) => void;
}) {
  const params = useSearchParams();
  const appliedRef = useRef<string | null>(null);

  useEffect(() => {
    const key = params.toString();
    if (!key || appliedRef.current === key) return;
    appliedRef.current = key;

    const surface = params.get("surface");
    const court = formatSlugLabel(params.get("court"));
    const area = params.get("area");
    const surround = params.get("surround");
    const lines = params.get("lines");

    const sport = formatSlugLabel(params.get("sport"));
    const lengthNum = params.get("length") ? Number(params.get("length")) : NaN;
    const widthNum = params.get("width") ? Number(params.get("width")) : NaN;
    const hasPlannerSize =
      Boolean(sport) &&
      Number.isFinite(lengthNum) &&
      Number.isFinite(widthNum) &&
      lengthNum > 0 &&
      widthNum > 0;

    const service = formatSlugLabel(params.get("service"));
    const product = formatSlugLabel(params.get("product"));
    const group = formatSlugLabel(params.get("group"));
    const rawNeed = params.get("need")?.trim().toLowerCase();
    const mappedNeed: ContactNeedId | undefined =
      rawNeed === "repair" ||
      rawNeed === "equipment" ||
      rawNeed === "shop-order" ||
      rawNeed === "other" ||
      rawNeed === "new-build"
        ? rawNeed
        : params.get("from") === "quote" ||
            hasPlannerSize ||
            service ||
            product ||
            group
          ? "new-build"
          : undefined;

    const messageLines: string[] = [];
    let plannerBanner: string | undefined;
    let size: string | undefined;
    let coloursBanner: string | undefined;
    let itemBanner: string | undefined;

    if (hasPlannerSize) {
      const m2 = Math.round(lengthNum * widthNum);
      const sqft = Math.round(lengthNum * widthNum * 10.7639);
      size = `${lengthNum} m × ${widthNum} m (${inrNum.format(sqft)} sq ft)`;
      plannerBanner = `${sport} · ${lengthNum} m × ${widthNum} m · ${inrNum.format(sqft)} sq ft (${inrNum.format(m2)} m²)`;
      messageLines.push(
        `Planned sport: ${sport}`,
        `Estimated size: ${lengthNum} m × ${widthNum} m (${inrNum.format(sqft)} sq ft / ${inrNum.format(m2)} m²)`,
      );
    }

    if (court && area && surround) {
      const surfaceLabel =
        surface === "acrylic" ? "PU / acrylic" : surface ?? "PU / acrylic";
      coloursBanner = `${court} · Playing area: ${area} · Surround: ${surround}${lines ? ` · Lines: ${lines}` : ""}`;
      messageLines.push(
        `Surface: ${surfaceLabel}`,
        `Court: ${court}`,
        `Playing area: ${area}`,
        `Surround: ${surround}`,
      );
      if (lines) messageLines.push(`Lines: ${lines}`);
    }

    const picked = service ?? product ?? group;
    if (picked) {
      itemBanner = service
        ? `Service: ${service}`
        : product
          ? `Product: ${product}`
          : `Group: ${group}`;
      messageLines.push(`Interested in: ${picked}`);
    }

    onPrefill({
      need: mappedNeed,
      size,
      plannerBanner,
      coloursBanner,
      itemBanner,
      message: messageLines.length ? `${messageLines.join("\n")}\n` : undefined,
      hasQuoteIntent: Boolean(
        params.get("from") === "quote" ||
          hasPlannerSize ||
          coloursBanner ||
          itemBanner,
      ),
    });
  }, [params, onPrefill]);

  return null;
}

type FormErrors = Partial<
  Record<"name" | "phone" | "email" | "city" | "orderNo" | "form", string>
>;

type ContactFormProps = {
  onFirstInteract?: () => void;
};

export function ContactForm({ onFirstInteract }: ContactFormProps) {
  const [need, setNeed] = useState<ContactNeedId>("new-build");
  const [place, setPlace] = useState<ContactPlaceId>("school");
  const [orderNo, setOrderNo] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(true);
  const [honeypot, setHoneypot] = useState("");

  // Optional quote / project detail fields (merged from /quote)
  const [showQuoteDetails, setShowQuoteDetails] = useState(false);
  const [siteSize, setSiteSize] = useState("");
  const [setting, setSetting] = useState("");
  const [ground, setGround] = useState("");
  const [budget, setBudget] = useState("");
  const [timeline, setTimeline] = useState("");

  // Summary banners populated from URL query params
  const [plannerBanner, setPlannerBanner] = useState<string | null>(null);
  const [coloursBanner, setColoursBanner] = useState<string | null>(null);
  const [itemBanner, setItemBanner] = useState<string | null>(null);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const messageRef = useRef<HTMLTextAreaElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const orderRef = useRef<HTMLInputElement>(null);
  const needCheckRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const placeCheckRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  const activeNeed =
    contactNeedOptions.find((o) => o.id === need) ?? contactNeedOptions[0];
  const isShopOrder = need === "shop-order";
  const supportsProjectDetails =
    need === "new-build" || need === "repair" || need === "equipment";

  const handlePrefill = useCallback((data: PrefillData) => {
    if (data.need) setNeed(data.need);
    if (data.size) setSiteSize(data.size);
    if (data.plannerBanner) setPlannerBanner(data.plannerBanner);
    if (data.coloursBanner) setColoursBanner(data.coloursBanner);
    if (data.itemBanner) setItemBanner(data.itemBanner);
    if (data.message) setMessage(data.message);
    if (data.hasQuoteIntent) setShowQuoteDetails(true);
  }, []);

  useEffect(() => {
    if (submitted) {
      animateSuccessCard(successRef.current);
    }
  }, [submitted]);

  function handleSelectNeed(nextId: ContactNeedId) {
    onFirstInteract?.();
    if (nextId === need) return;
    setNeed(nextId);
    if (nextId !== "shop-order") {
      setErrors((prev) => ({ ...prev, orderNo: undefined }));
    }
    const nextOption = contactNeedOptions.find((o) => o.id === nextId);
    if (nextOption) {
      crossfadePlaceholder(messageRef.current, nextOption.placeholder);
    }
    requestAnimationFrame(() => {
      popChipCheck(needCheckRefs.current[nextId] ?? null);
    });
  }

  function handleSelectPlace(nextId: ContactPlaceId) {
    onFirstInteract?.();
    if (nextId === place) return;
    setPlace(nextId);
    requestAnimationFrame(() => {
      popChipCheck(placeCheckRefs.current[nextId] ?? null);
    });
  }

  function validate(): { nextErrors: FormErrors; firstInvalid: HTMLElement | null } {
    const nextErrors: FormErrors = {};
    let firstInvalid: HTMLElement | null = null;

    if (isShopOrder && !orderNo.trim()) {
      nextErrors.orderNo = "Please enter your order number.";
      firstInvalid ??= orderRef.current;
    }
    if (!name.trim()) {
      nextErrors.name = "Please enter your full name.";
      firstInvalid ??= nameRef.current;
    }
    const cleanPhone = phone.replace(/\D/g, "");
    if (!/^\d{10}$/.test(cleanPhone)) {
      nextErrors.phone = "Enter a valid 10-digit mobile number.";
      firstInvalid ??= phoneRef.current;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid email address or leave it blank.";
      firstInvalid ??= emailRef.current;
    }
    if (!city.trim()) {
      nextErrors.city = "Please enter your city or town.";
      firstInvalid ??= cityRef.current;
    }

    return { nextErrors, firstInvalid };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onFirstInteract?.();
    if (submitting) return;

    const { nextErrors, firstInvalid } = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.orderNo) shakeField(orderRef.current);
      if (nextErrors.name) shakeField(nameRef.current);
      if (nextErrors.phone) shakeField(phoneRef.current);
      if (nextErrors.email) shakeField(emailRef.current);
      if (nextErrors.city) shakeField(cityRef.current);
      firstInvalid?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          need,
          place,
          order_no: isShopOrder ? orderNo.trim() : undefined,
          size: supportsProjectDetails ? siteSize.trim() || undefined : undefined,
          setting: supportsProjectDetails ? setting || undefined : undefined,
          ground: supportsProjectDetails ? ground || undefined : undefined,
          budget: supportsProjectDetails ? budget.trim() || undefined : undefined,
          timeline: supportsProjectDetails ? timeline || undefined : undefined,
          name: name.trim(),
          phone: phone.replace(/\D/g, ""),
          email: email.trim() || undefined,
          city: city.trim(),
          message: message.trim() || undefined,
          consent,
          source: plannerBanner || coloursBanner || itemBanner ? "quote" : "contact",
          website: honeypot || undefined,
        }),
      });

      if (!res.ok) {
        let errText =
          "We could not send your message right now. Please call or WhatsApp us directly.";
        try {
          const data = (await res.json()) as { message?: string };
          if (data?.message) errText = data.message;
        } catch {
          // Keep friendly fallback error
        }
        setErrors({ form: errText });
        return;
      }

      setSubmitted(true);
    } catch {
      setErrors({
        form: "Network error — your details are still saved above. Please try again or call us.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSubmitted(false);
    setOrderNo("");
    setName("");
    setPhone("");
    setEmail("");
    setCity("");
    setMessage("");
    setSiteSize("");
    setSetting("");
    setGround("");
    setBudget("");
    setTimeline("");
    setPlannerBanner(null);
    setColoursBanner(null);
    setItemBanner(null);
    setErrors({});
  }

  if (submitted) {
    return (
      <div
        ref={successRef}
        className="flex min-h-[520px] flex-col items-center justify-center p-7 text-center sm:p-10 lg:p-12"
      >
        <div className="relative flex size-20 items-center justify-center">
          <span
            data-success-ring
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-4 border-[#1B9800]/60"
          />
          <span className="flex size-16 items-center justify-center rounded-full bg-[#1B9800] text-white shadow-[0_12px_28px_rgba(27,152,0,0.28)]">
            <svg
              viewBox="0 0 36 36"
              fill="none"
              className="size-8"
              aria-hidden="true"
            >
              <path
                data-success-tick
                d="M9 18.5L15 24.5L27 12"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>

        <h3
          data-success-item
          className="mt-6 text-[28px] font-extrabold tracking-[-0.03em] text-[#142438]"
        >
          {contactFormCopy.successTitle}
        </h3>
        <p
          data-success-item
          className="mt-2.5 max-w-[340px] text-[15px] leading-[1.55] text-[#4A5B73]"
        >
          {contactFormCopy.successBody}
        </p>

        <button
          data-success-item
          type="button"
          onClick={handleReset}
          className="mt-7 inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#DDE2DC] bg-white px-6 text-[14px] font-bold text-[#142438] transition-colors hover:border-[#142438]/35 hover:bg-[#F5F7FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]"
        >
          {contactFormCopy.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      onFocusCapture={onFirstInteract}
      noValidate
      className="flex flex-col p-6 sm:p-8 lg:p-10"
    >
      <Suspense fallback={null}>
        <QueryPrefillReader onPrefill={handlePrefill} />
      </Suspense>

      {/* Badge + heading */}
      <div data-ct-form-head>
        <span className="inline-flex items-center rounded-full bg-[#FFF4D6] px-3 py-1 text-[10.5px] font-bold tracking-[0.12em] text-[#8A5A00] uppercase">
          {contactFormCopy.badge}
        </span>
      </div>
      <h2
        data-ct-form-head
        className="mt-3 text-[26px] leading-[1.12] font-extrabold tracking-[-0.03em] text-[#142438] sm:text-[32px]"
      >
        {contactFormCopy.title}
      </h2>
      <p data-ct-form-head className="mt-1.5 text-[14px] text-[#4A5B73]">
        {contactFormCopy.sub}
      </p>

      {/* Prefill banners carried over from /quote, planner, colour picker, or product/service cards */}
      {(plannerBanner || coloursBanner || itemBanner) && (
        <div className="mt-4 flex flex-col gap-2">
          {itemBanner && (
            <div className="rounded-[12px] border border-[#C9D8FF] bg-[#EEF3FF] px-3.5 py-2.5 text-[13px] font-semibold text-[#0B2259]">
              {itemBanner}
            </div>
          )}
          {plannerBanner && (
            <div className="rounded-[12px] border border-[#C8E4C1] bg-[#EEF7EB] px-3.5 py-2.5 text-[13px] text-[#173811]">
              <span className="font-bold">Planned ground size:</span>{" "}
              {plannerBanner}
            </div>
          )}
          {coloursBanner && (
            <div className="rounded-[12px] border border-[#DDE6EB] bg-[#F5F7FA] px-3.5 py-2.5 text-[13px] text-[#142438]">
              <span className="font-bold">Selected court colours:</span>{" "}
              {coloursBanner}
            </div>
          )}
        </div>
      )}

      {/* Honeypot */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="pointer-events-none fixed -left-[9999px] opacity-0"
      />

      {/* Step 1: What do you need? */}
      <div className="mt-6">
        <p className="flex items-center gap-2 text-[13.5px] font-bold text-[#142438]">
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#142438] text-[11px] font-bold text-white">
            1
          </span>
          <span>{contactFormCopy.step1}</span>
        </p>

        <div
          role="radiogroup"
          aria-label={contactFormCopy.step1}
          className="mt-2.5 flex flex-wrap gap-2"
        >
          {contactNeedOptions.map((opt) => {
            const active = need === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                data-ct-form-chip
                onClick={() => handleSelectNeed(opt.id)}
                className={cn(
                  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                  active
                    ? "border-[#142438] bg-[#142438] text-white"
                    : "border-[#DFE5EC] bg-[#F7F9FB] text-[#142438] hover:border-[#142438]/30 hover:bg-white",
                )}
              >
                {active && (
                  <span
                    ref={(el) => {
                      needCheckRefs.current[opt.id] = el;
                    }}
                    className="inline-flex"
                  >
                    <LuCheck aria-hidden className="size-3.5" strokeWidth={2.8} />
                  </span>
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Conditional Shop Order note + Order Number field */}
        <div
          aria-hidden={!isShopOrder}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-350 ease-out motion-reduce:transition-none",
            isShopOrder
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <div className="mt-3 rounded-[14px] border border-[#DFDAFA] bg-[#F3F0FE] p-3.5">
              <p className="flex items-start gap-2 text-[12.5px] leading-[1.45] font-medium text-[#3C3085]">
                <LuPackage aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>{contactFormCopy.shopOrderNote}</span>
              </p>
              <div className="mt-2.5">
                <label
                  htmlFor="ct-order-no"
                  className="block text-[12.5px] font-bold text-[#142438]"
                >
                  Order number *
                </label>
                <input
                  ref={orderRef}
                  id="ct-order-no"
                  type="text"
                  tabIndex={isShopOrder ? 0 : -1}
                  value={orderNo}
                  onChange={(e) => {
                    setOrderNo(e.target.value);
                    if (errors.orderNo) {
                      setErrors((p) => ({ ...p, orderNo: undefined }));
                    }
                  }}
                  placeholder="e.g. GP-2026-1042"
                  className={cn(
                    "mt-1 h-10 w-full rounded-[10px] border bg-white px-3 text-[14px] text-[#142438] outline-none transition-[border-color,box-shadow] focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12",
                    errors.orderNo ? "border-[#E6222E]" : "border-[#D6D0F2]",
                  )}
                />
                {errors.orderNo && (
                  <p role="alert" className="mt-1 text-[12px] font-medium text-[#E6222E]">
                    {errors.orderNo}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step 2: Where is it for? */}
      <div className="mt-5">
        <p className="flex items-center gap-2 text-[13.5px] font-bold text-[#142438]">
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#142438] text-[11px] font-bold text-white">
            2
          </span>
          <span>{contactFormCopy.step2}</span>
        </p>

        <div
          role="radiogroup"
          aria-label={contactFormCopy.step2}
          className="mt-2.5 flex flex-wrap gap-2"
        >
          {contactPlaceOptions.map((opt) => {
            const active = place === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                data-ct-form-chip
                onClick={() => handleSelectPlace(opt.id)}
                className={cn(
                  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                  active
                    ? "border-[#142438] bg-[#142438] text-white"
                    : "border-[#DFE5EC] bg-[#F7F9FB] text-[#142438] hover:border-[#142438]/30 hover:bg-white",
                )}
              >
                {active && (
                  <span
                    ref={(el) => {
                      placeCheckRefs.current[opt.id] = el;
                    }}
                    className="inline-flex"
                  >
                    <LuCheck aria-hidden className="size-3.5" strokeWidth={2.8} />
                  </span>
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Your details */}
      <div className="mt-5">
        <p className="flex items-center gap-2 text-[13.5px] font-bold text-[#142438]">
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#142438] text-[11px] font-bold text-white">
            3
          </span>
          <span>{contactFormCopy.step3}</span>
        </p>

        <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div data-ct-field>
            <label
              htmlFor="ct-name"
              className="block text-[12.5px] font-semibold text-[#142438]"
            >
              Full name *
            </label>
            <input
              ref={nameRef}
              id="ct-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="Your name"
              className={cn(
                "mt-1 h-11 w-full rounded-[11px] border bg-white px-3.5 text-[14px] text-[#142438] outline-none transition-[border-color,box-shadow] focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12",
                errors.name ? "border-[#E6222E]" : "border-[#DCE3EA]",
              )}
            />
            {errors.name && (
              <p role="alert" className="mt-1 text-[12px] font-medium text-[#E6222E]">
                {errors.name}
              </p>
            )}
          </div>

          <div data-ct-field>
            <label
              htmlFor="ct-phone"
              className="block text-[12.5px] font-semibold text-[#142438]"
            >
              Phone *
            </label>
            <div
              className={cn(
                "mt-1 flex h-11 items-center overflow-hidden rounded-[11px] border bg-white transition-[border-color,box-shadow] focus-within:border-[#0033B8] focus-within:ring-4 focus-within:ring-[#0033B8]/12",
                errors.phone ? "border-[#E6222E]" : "border-[#DCE3EA]",
              )}
            >
              <span className="flex h-full items-center border-r border-[#E4E9EF] bg-[#F5F7FA] px-3 text-[13.5px] font-semibold text-[#4A5B73]">
                +91
              </span>
              <input
                ref={phoneRef}
                id="ct-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setPhone(digits);
                  if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                }}
                placeholder="10-digit mobile"
                className="h-full w-full px-3 text-[14px] text-[#142438] tabular-nums outline-none"
              />
            </div>
            {errors.phone && (
              <p role="alert" className="mt-1 text-[12px] font-medium text-[#E6222E]">
                {errors.phone}
              </p>
            )}
          </div>

          <div data-ct-field>
            <label
              htmlFor="ct-email"
              className="block text-[12.5px] font-semibold text-[#142438]"
            >
              Email <span className="font-normal text-[#7B8794]">(optional)</span>
            </label>
            <input
              ref={emailRef}
              id="ct-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="you@example.com"
              className={cn(
                "mt-1 h-11 w-full rounded-[11px] border bg-white px-3.5 text-[14px] text-[#142438] outline-none transition-[border-color,box-shadow] focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12",
                errors.email ? "border-[#E6222E]" : "border-[#DCE3EA]",
              )}
            />
            {errors.email && (
              <p role="alert" className="mt-1 text-[12px] font-medium text-[#E6222E]">
                {errors.email}
              </p>
            )}
          </div>

          <div data-ct-field>
            <label
              htmlFor="ct-city"
              className="block text-[12.5px] font-semibold text-[#142438]"
            >
              City or town *
            </label>
            <input
              ref={cityRef}
              id="ct-city"
              type="text"
              autoComplete="address-level2"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                if (errors.city) setErrors((p) => ({ ...p, city: undefined }));
              }}
              placeholder="e.g. Jaipur"
              className={cn(
                "mt-1 h-11 w-full rounded-[11px] border bg-white px-3.5 text-[14px] text-[#142438] outline-none transition-[border-color,box-shadow] focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12",
                errors.city ? "border-[#E6222E]" : "border-[#DCE3EA]",
              )}
            />
            {errors.city && (
              <p role="alert" className="mt-1 text-[12px] font-medium text-[#E6222E]">
                {errors.city}
              </p>
            )}
          </div>

          {/* Merged Quote project details (optional, collapsible) */}
          {supportsProjectDetails && (
            <div data-ct-field className="sm:col-span-2">
              <button
                type="button"
                aria-expanded={showQuoteDetails}
                onClick={() => setShowQuoteDetails((prev) => !prev)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[11px] border px-3.5 py-2.5 text-left text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8]",
                  showQuoteDetails
                    ? "border-[#0033B8]/35 bg-[#F2F6FF] text-[#0033B8]"
                    : "border-[#DFE5EC] bg-[#F7F9FB] text-[#142438] hover:border-[#0033B8]/35 hover:bg-[#F2F6FF]",
                )}
              >
                <span>
                  Add site size, ground type, budget &amp; timeline{" "}
                  <span className="font-normal text-[#6B7A8C]">(optional)</span>
                </span>
                <LuChevronDown
                  aria-hidden
                  className={cn(
                    "size-4 shrink-0 text-[#4A5B73] transition-transform duration-200",
                    showQuoteDetails && "rotate-180 text-[#0033B8]",
                  )}
                />
              </button>

              <div
                aria-hidden={!showQuoteDetails}
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                  showQuoteDetails
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <div className="mt-2.5 grid grid-cols-1 gap-3 rounded-[14px] border border-[#E4E9EF] bg-[#F7F9FB] p-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="ct-size"
                        className="block text-[12px] font-semibold text-[#142438]"
                      >
                        {enquiryCopy.size}
                      </label>
                      <input
                        id="ct-size"
                        type="text"
                        tabIndex={showQuoteDetails ? 0 : -1}
                        value={siteSize}
                        onChange={(e) => setSiteSize(e.target.value)}
                        placeholder="e.g. 40 m × 20 m"
                        className="mt-1 h-10 w-full rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-[#142438] outline-none focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="ct-setting"
                        className="block text-[12px] font-semibold text-[#142438]"
                      >
                        {enquiryCopy.setting}
                      </label>
                      <select
                        id="ct-setting"
                        tabIndex={showQuoteDetails ? 0 : -1}
                        value={setting}
                        onChange={(e) => setSetting(e.target.value)}
                        className="mt-1 h-10 w-full rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-[#142438] outline-none focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12"
                      >
                        <option value="">Select…</option>
                        {enquiryCopy.settingOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="ct-ground"
                        className="block text-[12px] font-semibold text-[#142438]"
                      >
                        {enquiryCopy.ground}
                      </label>
                      <select
                        id="ct-ground"
                        tabIndex={showQuoteDetails ? 0 : -1}
                        value={ground}
                        onChange={(e) => setGround(e.target.value)}
                        className="mt-1 h-10 w-full rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-[#142438] outline-none focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12"
                      >
                        <option value="">Select…</option>
                        {enquiryCopy.groundOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="ct-timeline"
                        className="block text-[12px] font-semibold text-[#142438]"
                      >
                        {enquiryCopy.timeline}
                      </label>
                      <select
                        id="ct-timeline"
                        tabIndex={showQuoteDetails ? 0 : -1}
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        className="mt-1 h-10 w-full rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-[#142438] outline-none focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12"
                      >
                        <option value="">Select…</option>
                        {enquiryCopy.timelineOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor="ct-budget"
                        className="block text-[12px] font-semibold text-[#142438]"
                      >
                        {enquiryCopy.budget}
                      </label>
                      <input
                        id="ct-budget"
                        type="text"
                        tabIndex={showQuoteDetails ? 0 : -1}
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        placeholder="Optional rough range"
                        className="mt-1 h-10 w-full rounded-[10px] border border-[#DCE3EA] bg-white px-3 text-[13.5px] text-[#142438] outline-none focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div data-ct-field className="sm:col-span-2">
            <label
              htmlFor="ct-message"
              className="block text-[12.5px] font-semibold text-[#142438]"
            >
              Message <span className="font-normal text-[#7B8794]">(optional)</span>
            </label>
            <textarea
              ref={messageRef}
              id="ct-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={activeNeed.placeholder}
              className="mt-1 w-full resize-y rounded-[11px] border border-[#DCE3EA] bg-white px-3.5 py-2.5 text-[14px] leading-[1.5] text-[#142438] outline-none transition-[border-color,box-shadow] focus:border-[#0033B8] focus:ring-4 focus:ring-[#0033B8]/12"
            />
          </div>
        </div>
      </div>

      {/* Consent */}
      <label
        data-ct-form-foot
        className="mt-4 flex cursor-pointer items-center gap-2.5 text-[13px] text-[#4A5B73]"
      >
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="size-4 rounded border-[#CBD5E1] accent-[#142438]"
        />
        <span>{contactFormCopy.consent}</span>
      </label>

      {errors.form && (
        <p
          role="alert"
          className="mt-3 rounded-[10px] border border-[#E6222E]/25 bg-[#FDECEC] px-3.5 py-2.5 text-[13px] font-medium text-[#B3141E]"
        >
          {errors.form}
        </p>
      )}

      {/* Submit button */}
      <button
        data-ct-form-foot
        type="submit"
        disabled={submitting}
        className="group mt-5 inline-flex h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FFCC0D] px-6 text-[15px] font-bold text-[#142438] shadow-[0_10px_24px_rgba(255,204,13,0.34)] transition-[transform,box-shadow,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#FFD633] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0033B8] disabled:cursor-wait disabled:opacity-75"
      >
        {submitting ? (
          <>
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-[#142438]/30 border-t-[#142438]"
            />
            <span>{contactFormCopy.sending}</span>
          </>
        ) : (
          <>
            <span>{contactFormCopy.submit}</span>
            <LuArrowRight
              aria-hidden
              className="size-4 transition-transform duration-200 group-hover:translate-x-1"
            />
          </>
        )}
      </button>

      <p
        data-ct-form-foot
        className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[12px] text-[#6B7A8C]"
      >
        <LuLock aria-hidden className="size-3.5" />
        <span>{contactFormCopy.privacyNote}</span>
      </p>
    </form>
  );
}

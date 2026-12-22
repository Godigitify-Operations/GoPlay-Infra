"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@goplay/ui/components/button";
import { Checkbox } from "@goplay/ui/components/checkbox";
import { Input } from "@goplay/ui/components/input";
import { Label } from "@goplay/ui/components/label";
import { Textarea } from "@goplay/ui/components/textarea";
import { cn } from "@goplay/ui/lib/utils";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useId, useState } from "react";
import { Controller, useForm, type FieldPath } from "react-hook-form";
import { z } from "zod";

import { readUtm } from "@/components/forms/utm-capture";
import { TURNSTILE_SITE_KEY, Turnstile } from "@/components/forms/turnstile";
import { BUDGET_OPTIONS } from "@/lib/budget";

const BUDGET_VALUES = BUDGET_OPTIONS.map((o) => o.value) as [
  (typeof BUDGET_OPTIONS)[number]["value"],
  ...(typeof BUDGET_OPTIONS)[number]["value"][],
];

// Mirrors EnquiryIn in apps/api/app/schemas/public.py (the API checks again).
const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  organisation: z.string().trim().max(200).optional(),
  email: z.email("Please enter a valid email address.").max(254),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-() ]{7,20}$/, "Please enter a valid phone number.")
    .or(z.literal("")),
  location: z.string().trim().max(200).optional(),
  quantity_or_scale: z.string().trim().max(200).optional(),
  budget: z.enum(BUDGET_VALUES).or(z.literal("")),
  message: z.string().trim().max(5000).optional(),
  consent: z.boolean().refine((v) => v, "Please agree so we can contact you."),
  website: z.string().optional(), // honeypot
});

type Values = z.infer<typeof schema>;

export type EnquiryAbout = {
  label: string;
  productSlug?: string; // "category/product"
  serviceSlug?: string;
};

export function EnquiryForm({
  type,
  about,
  defaultMessage,
  sourcePage,
}: {
  type: "quote" | "contact";
  about?: EnquiryAbout | null;
  defaultMessage?: string;
  sourcePage?: string;
}) {
  const router = useRouter();
  const formId = useId();
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      organisation: "",
      email: "",
      phone: "",
      location: "",
      quantity_or_scale: "",
      budget: "",
      message: defaultMessage ?? "",
      consent: false,
      website: "",
    },
  });

  const onToken = useCallback((token: string | null) => setCaptcha(token), []);

  async function onSubmit(values: Values) {
    setFormError(null);
    if (TURNSTILE_SITE_KEY && !captcha) {
      setFormError("Please complete the “I'm not a robot” check.");
      return;
    }
    const body = {
      ...values,
      type,
      phone: values.phone || null,
      budget: type === "quote" ? values.budget || null : null,
      product_slug: about?.productSlug ?? null,
      service_slug: about?.serviceSlug ?? null,
      source_page: sourcePage ?? window.location.pathname,
      utm: readUtm(),
      captcha_token: captcha,
    };
    let response: Response;
    try {
      response = await fetch("/api/public/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch {
      setFormError("We couldn't send your message. Check your connection and try again.");
      return;
    }
    if (response.ok) {
      const { reference } = (await response.json()) as { reference: string };
      router.push(`/${type}/thank-you?ref=${encodeURIComponent(reference)}`);
      return;
    }
    setCaptchaReset((n) => n + 1);
    const data = (await response.json().catch(() => null)) as { detail?: unknown } | null;
    if (response.status === 422 && Array.isArray(data?.detail)) {
      for (const item of data.detail as { loc?: unknown[]; msg?: string }[]) {
        const field = item.loc?.[1];
        if (typeof field === "string" && field in schema.shape) {
          setError(field as FieldPath<Values>, {
            message: item.msg?.replace(/^Value error, /, ""),
          });
        }
      }
      setFormError("Please check the highlighted fields.");
      return;
    }
    setFormError(
      typeof data?.detail === "string"
        ? data.detail
        : "Something went wrong. Please try again in a minute.",
    );
  }

  const field = (name: keyof Values) => ({
    id: `${formId}-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${formId}-${name}-error` : undefined,
  });
  const error = (name: keyof Values) =>
    errors[name] ? (
      <p id={`${formId}-${name}-error`} className="text-sm text-destructive">
        {errors[name]?.message}
      </p>
    ) : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {about && (
        <p className="rounded-lg bg-paper px-4 py-3 text-sm text-slate-brand">
          Enquiry about: <span className="font-semibold text-ink">{about.label}</span>
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Row label="Your name" htmlFor={`${formId}-name`} required>
          <Input autoComplete="name" {...field("name")} {...register("name")} />
          {error("name")}
        </Row>
        <Row
          label="Organisation"
          htmlFor={`${formId}-organisation`}
          hint="School, society, company…"
        >
          <Input
            autoComplete="organization"
            {...field("organisation")}
            {...register("organisation")}
          />
          {error("organisation")}
        </Row>
        <Row label="Email" htmlFor={`${formId}-email`} required>
          <Input type="email" autoComplete="email" {...field("email")} {...register("email")} />
          {error("email")}
        </Row>
        <Row label="Phone" htmlFor={`${formId}-phone`}>
          <Input type="tel" autoComplete="tel" {...field("phone")} {...register("phone")} />
          {error("phone")}
        </Row>
        <Row label="Site location" htmlFor={`${formId}-location`} hint="City or area">
          <Input autoComplete="address-level2" {...field("location")} {...register("location")} />
          {error("location")}
        </Row>
        {type === "quote" && (
          <Row
            label="Size or quantity"
            htmlFor={`${formId}-quantity_or_scale`}
            hint="e.g. 2 courts, 500 sq ft"
          >
            <Input {...field("quantity_or_scale")} {...register("quantity_or_scale")} />
            {error("quantity_or_scale")}
          </Row>
        )}
        {type === "quote" && (
          <Row label="Budget" htmlFor={`${formId}-budget`} hint="A rough range helps us plan">
            <select
              {...field("budget")}
              {...register("budget")}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none md:text-sm"
            >
              <option value="">Choose a range</option>
              {BUDGET_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {error("budget")}
          </Row>
        )}
      </div>

      <Row
        label={type === "quote" ? "Tell us about your project" : "Your message"}
        htmlFor={`${formId}-message`}
      >
        <Textarea rows={5} {...field("message")} {...register("message")} />
        {error("message")}
      </Row>

      {/* Honeypot: hidden from people and screen readers; bots tend to fill it. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${formId}-website`}>Website</label>
        <input id={`${formId}-website`} tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="space-y-1">
        <div className="flex items-start gap-3">
          <Controller
            control={control}
            name="consent"
            render={({ field: f }) => (
              <Checkbox
                id={`${formId}-consent`}
                checked={f.value}
                onCheckedChange={(v) => f.onChange(v === true)}
                onBlur={f.onBlur}
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? `${formId}-consent-error` : undefined}
                className="mt-0.5"
              />
            )}
          />
          <Label
            htmlFor={`${formId}-consent`}
            className="block leading-snug font-normal text-slate-brand"
          >
            I agree that GoPlay Infra may contact me about this enquiry, as described in the{" "}
            <Link href="/privacy" className="text-brand-blue underline">
              privacy policy
            </Link>
            .
          </Label>
        </div>
        {error("consent")}
      </div>

      <Turnstile onToken={onToken} resetKey={captchaReset} />

      {formError && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting && <Loader2 className="animate-spin" />}
        {type === "quote" ? "Send quote request" : "Send message"}
      </Button>
    </form>
  );
}

function Row({
  label,
  htmlFor,
  required,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5")}>
      <Label htmlFor={htmlFor} className="text-ink">
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden>
            {" "}
            *
          </span>
        ) : (
          <span className="font-normal text-slate-brand"> (optional)</span>
        )}
      </Label>
      {hint && <p className="text-xs text-slate-brand">{hint}</p>}
      {children}
    </div>
  );
}

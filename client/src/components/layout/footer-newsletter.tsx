"use client";

import { useState } from "react";
import { LuCheck, LuLoader } from "react-icons/lu";

import { footerCopy } from "@/content/footer";

export function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot.trim()) return;

    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setErrorText(footerCopy.newsletterError);
      return;
    }

    setStatus("sending");
    setErrorText(null);

    try {
      const res = await fetch("/api/v1/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, source: "footer", website: honeypot }),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
      setErrorText(footerCopy.newsletterError);
    }
  };

  return (
    <div
      data-ft="reveal"
      className="rounded-[22px] border border-white/10 bg-white/[0.05] p-5 md:p-6"
    >
      <h2 className="text-[19px] leading-[1.25] font-bold text-white md:text-[20px]">
        {footerCopy.newsletterTitle}
      </h2>
      <p className="mt-1.5 text-[13.5px] leading-[1.5] text-[#9FB3C8]">
        {footerCopy.newsletterSub}
      </p>

      {status === "success" ? (
        <p
          role="status"
          className="mt-4 inline-flex items-center gap-2 rounded-[12px] bg-[#1B9800]/20 px-4 py-2.5 text-[14px] font-semibold text-[#9AF086]"
        >
          <LuCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{footerCopy.newsletterSuccess}</span>
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-4">
          <label htmlFor="footer-newsletter-email" className="sr-only">
            Email address for monthly projects and guides newsletter
          </label>
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="flex h-[52px] items-center rounded-[14px] border border-white/15 bg-white/[0.06] p-1.5 focus-within:border-[#FFCC0D]">
            <input
              id="footer-newsletter-email"
              type="email"
              autoComplete="email"
              disabled={status === "sending"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={footerCopy.newsletterPlaceholder}
              aria-invalid={status === "error"}
              aria-describedby={errorText ? "footer-newsletter-error" : undefined}
              className="h-full min-w-0 flex-1 bg-transparent px-3 text-[14px] text-white placeholder:text-[#7F93A8] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex h-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] bg-[#FFCC0D] px-4 text-[13.5px] font-bold text-[#142438] transition-colors hover:bg-[#F2C000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A9E0] disabled:opacity-65 md:px-5"
            >
              {status === "sending" ? (
                <LuLoader className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              <span>{footerCopy.newsletterCta}</span>
            </button>
          </div>

          {errorText ? (
            <p
              id="footer-newsletter-error"
              role="alert"
              className="mt-2 text-[12.5px] font-medium text-[#FCA5A5]"
            >
              {errorText}
            </p>
          ) : null}
        </form>
      )}
    </div>
  );
}

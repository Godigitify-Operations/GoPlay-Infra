"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { LuMail, LuUser } from "react-icons/lu";

import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import { useCartItems } from "../../cart-store";
import {
  updateCheckoutState,
  useCheckoutHydrated,
  useCheckoutState,
} from "../../checkout-store";
import { CheckoutShell } from "./checkout-shell";

function deriveNameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const cleaned = local
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
  return cleaned || "Customer";
}

function safeNextPath(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

export function LoginStepView() {
  return (
    <Suspense fallback={null}>
      <LoginStepViewInner />
    </Suspense>
  );
}

function LoginStepViewInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const hydrated = useCheckoutHydrated();
  const items = useCartItems();
  const state = useCheckoutState();

  const [email, setEmail] = useState(state.user?.email ?? "");
  const [fullName, setFullName] = useState(state.user?.name ?? "");
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [stage, setStage] = useState<"email" | "code" | "name">("email");
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [error, setError] = useState<string | null>(null);
  const [codeShake, setCodeShake] = useState(false);
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [resendSec, setResendSec] = useState(0);
  const digitRefs = useRef<Array<HTMLInputElement | null>>([]);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Guard: empty cart → /cart (only for checkout flow; skip when logging in for ?next=/account...).
  useEffect(() => {
    if (!hydrated || nextPath) return;
    if (items.length === 0) {
      router.replace(routes.public.cart);
    }
  }, [hydrated, items.length, nextPath, router]);

  useEffect(() => {
    if (resendSec <= 0) return;
    const id = window.setInterval(() => {
      setResendSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendSec]);

  if (!hydrated || (!nextPath && items.length === 0)) {
    return null;
  }

  function handleSendCode(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (usePassword) {
      if (!password.trim()) {
        setError("Enter your password.");
        return;
      }
      updateCheckoutState({
        user: {
          email: trimmed,
          name: fullName.trim() || deriveNameFromEmail(trimmed),
        },
      });
      router.push(nextPath ?? routes.public.checkoutAddress);
      return;
    }
    setStage("code");
    setAttemptsLeft(5);
    setDigits(["", "", "", "", "", ""]);
    setResendSec(30);
    window.setTimeout(() => digitRefs.current[0]?.focus(), 80);
  }

  function handleDigitChange(idx: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      setDigits((prev) => prev.map((d, i) => (i === idx ? "" : d)));
      return;
    }
    if (clean.length > 1) {
      const next = [...digits];
      clean
        .slice(0, 6)
        .split("")
        .forEach((ch, offset) => {
          if (idx + offset < 6) next[idx + offset] = ch;
        });
      setDigits(next);
      const focusIdx = Math.min(5, idx + clean.length);
      digitRefs.current[focusIdx]?.focus();
      setError(null);
      return;
    }
    setDigits((prev) => prev.map((d, i) => (i === idx ? clean : d)));
    setError(null);
    if (idx < 5) digitRefs.current[idx + 1]?.focus();
  }

  function handleDigitKeyDown(idx: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      digitRefs.current[idx - 1]?.focus();
    }
  }

  function triggerShake() {
    setCodeShake(false);
    requestAnimationFrame(() => {
      setCodeShake(true);
      window.setTimeout(() => setCodeShake(false), 320);
    });
  }

  function handleVerifyCode(e?: React.FormEvent) {
    e?.preventDefault();
    const code = digits.join("");
    if (code.length < 6) {
      setError("Enter the 6-digit code sent to your email.");
      triggerShake();
      return;
    }
    if (attemptsLeft <= 0) {
      setError("Too many tries. Send a new code.");
      return;
    }
    // Demo mode: "000000" shows the wrong-code shake & remaining attempts.
    if (code === "000000") {
      const left = attemptsLeft - 1;
      setAttemptsLeft(left);
      setError(
        left > 0
          ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.`
          : "Too many wrong tries. Send a new code.",
      );
      triggerShake();
      return;
    }
    setError(null);
    // Ask for name once for new accounts (pre-filled if editing existing session).
    if (!fullName.trim()) {
      setFullName(deriveNameFromEmail(email.trim()));
    }
    setStage("name");
    window.setTimeout(() => nameInputRef.current?.focus(), 80);
  }

  function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = fullName.trim();
    if (!cleanName) {
      setError("Enter your full name to continue.");
      return;
    }
    updateCheckoutState({
      user: {
        email: email.trim(),
        name: cleanName,
      },
    });
    router.push(nextPath ?? routes.public.checkoutAddress);
  }

  return (
    <CheckoutShell
      step="login"
      title="Log in"
      subtitle="Use your email to track your order and get updates."
      mobileAction={null}
    >
      <div className="rounded-[24px] border border-[#E6ECF2] bg-white p-5 sm:p-7">
        {stage === "email" && (
          <form
            onSubmit={handleSendCode}
            className="flex max-w-[440px] flex-col gap-4"
          >
            <p className="text-[14.5px] leading-relaxed text-[#4A5B73]">
              {usePassword
                ? "Log in with your email and password."
                : "Use your email. We send a 6-digit code, so there is no password to remember. New here? The same code makes your account."}
            </p>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-bold text-goplay-ink">
                Email
              </span>
              <span className="flex h-12 items-center gap-2.5 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3.5 focus-within:border-goplay-blue">
                <LuMail aria-hidden className="size-4 text-[#8A96A5]" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  placeholder="coach.ravi@example.com"
                  className="w-full bg-transparent text-[14.5px] font-medium text-goplay-ink outline-none placeholder:text-[#94A3B8]"
                />
              </span>
            </label>

            {usePassword && (
              <label className="flex flex-col gap-1.5">
                <span className="text-[12.5px] font-bold text-goplay-ink">
                  Password
                </span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Enter your password"
                  className="h-12 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3.5 text-[14.5px] text-goplay-ink outline-none focus:border-goplay-blue"
                />
              </label>
            )}

            {error && (
              <p role="alert" className="text-[12.5px] font-bold text-goplay-red">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-goplay-ink px-7 text-[14.5px] font-extrabold text-white transition-colors hover:bg-goplay-blue sm:w-fit"
            >
              {usePassword ? "Log in" : "Send code"}
            </button>

            <p className="text-[13px] text-[#64748B]">
              {usePassword ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setUsePassword(false);
                      setError(null);
                    }}
                    className="cursor-pointer font-bold text-goplay-blue hover:underline"
                  >
                    Use email code instead
                  </button>{" "}
                  ·{" "}
                  <Link
                    href={routes.public.forgotPassword}
                    className="font-semibold hover:underline"
                  >
                    Forgot password
                  </Link>
                </>
              ) : (
                <>
                  Have a password?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setUsePassword(true);
                      setError(null);
                    }}
                    className="cursor-pointer font-bold text-goplay-blue hover:underline"
                  >
                    Log in with password
                  </button>
                </>
              )}
            </p>
          </form>
        )}

        {stage === "code" && (
          <form
            onSubmit={handleVerifyCode}
            className="co-step-in flex max-w-[440px] flex-col gap-4"
          >
            <p className="text-[14.5px] text-[#4A5B73]">
              We sent a code to{" "}
              <strong className="font-extrabold text-goplay-ink">{email}</strong>{" "}
              ·{" "}
              <button
                type="button"
                onClick={() => {
                  setStage("email");
                  setError(null);
                }}
                className="cursor-pointer font-bold text-goplay-blue hover:underline"
              >
                Change
              </button>
            </p>

            <div
              role="group"
              aria-label="6-digit code"
              className={cn("grid grid-cols-6 gap-2", codeShake && "pdp-shake")}
            >
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    digitRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={idx === 0 ? "one-time-code" : undefined}
                  aria-label={`Digit ${idx + 1} of 6`}
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                  className={cn(
                    "h-12 w-full rounded-[12px] border-2 text-center text-[18px] font-extrabold text-goplay-ink tabular-nums outline-none focus:border-goplay-blue",
                    error ? "border-goplay-red" : "border-[#DCE3EA]",
                  )}
                />
              ))}
            </div>

            {error && (
              <p
                role="alert"
                aria-live="assertive"
                className="text-[12.5px] font-bold text-goplay-red"
              >
                {error}
              </p>
            )}

            <p className="text-[12.5px] text-[#64748B]">
              Didn&apos;t get it?{" "}
              {resendSec > 0 ? (
                <span>
                  Resend in 0:{String(resendSec).padStart(2, "0")}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSendCode()}
                  className="cursor-pointer font-bold text-goplay-blue hover:underline"
                >
                  Resend code
                </button>
              )}{" "}
              · Check spam too.
            </p>

            <button
              type="submit"
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-goplay-ink px-7 text-[14.5px] font-extrabold text-white transition-colors hover:bg-goplay-blue sm:w-fit"
            >
              Verify and continue
            </button>

            <p className="text-[11.5px] text-[#8A96A5]">
              Demo mode: enter any 6 digits (except 000000 to test invalid-code
              feedback).
            </p>
          </form>
        )}

        {stage === "name" && (
          <form
            onSubmit={handleSaveName}
            className="co-step-in flex max-w-[440px] flex-col gap-4"
          >
            <p className="text-[14.5px] text-[#4A5B73]">
              Verified{" "}
              <strong className="font-extrabold text-goplay-ink">{email}</strong>.
              What name should we put on your order?
            </p>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-bold text-goplay-ink">
                Full name
              </span>
              <span className="flex h-12 items-center gap-2.5 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3.5 focus-within:border-goplay-blue">
                <LuUser aria-hidden className="size-4 text-[#8A96A5]" />
                <input
                  ref={nameInputRef}
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    setError(null);
                  }}
                  placeholder="Ravi Verma"
                  className="w-full bg-transparent text-[14.5px] font-medium text-goplay-ink outline-none placeholder:text-[#94A3B8]"
                />
              </span>
            </label>

            {error && (
              <p role="alert" className="text-[12.5px] font-bold text-goplay-red">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-goplay-ink px-7 text-[14.5px] font-extrabold text-white transition-colors hover:bg-goplay-blue sm:w-fit"
            >
              {nextPath ? "Continue" : "Continue to delivery address"}
            </button>
          </form>
        )}
      </div>
    </CheckoutShell>
  );
}

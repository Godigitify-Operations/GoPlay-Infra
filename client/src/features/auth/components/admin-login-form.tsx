"use client";

import { useActionState, useId, useRef, useState } from "react";
import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";

import { Spinner } from "@/components/ui/spinner";

import { adminCopy } from "@/content/en/admin";
import { authCopy as copy } from "@/content/en/account";
import {
  adminLoginAction,
  type LoginActionState,
} from "@/features/auth/actions";

import styles from "./admin-login-form.module.css";

const initialState: LoginActionState = { error: null };

// Deterministic decorative barcode bars (x, width) in a 240x24 viewBox.
const BARCODE_BARS: ReadonlyArray<readonly [number, number]> = [
  [0, 3], [5, 1.5], [9, 3], [15, 1.5], [19, 1.5], [23, 4], [30, 1.5],
  [34, 2.5], [40, 1.5], [44, 3.5], [50, 1.5], [55, 2], [60, 1.5], [64, 4],
  [71, 2], [76, 1.5], [80, 3], [86, 1.5], [91, 2.5], [96, 1.5], [100, 4],
  [107, 1.5], [111, 2], [116, 3.5], [122, 1.5], [126, 2], [131, 4],
  [138, 1.5], [142, 3], [148, 1.5], [153, 2], [158, 3.5], [164, 1.5],
  [168, 2.5], [173, 1.5], [177, 4], [184, 1.5], [188, 3], [194, 1.5],
  [198, 2], [203, 3.5], [209, 1.5], [213, 2.5], [218, 1.5], [222, 4],
  [229, 1.5], [233, 2.5], [238, 2],
];

type AdminLoginFormProps = {
  nextPath?: string;
};

export function AdminLoginForm({ nextPath }: AdminLoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    adminLoginAction,
    initialState,
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isTilting, setIsTilting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isBouncing, setIsBouncing] = useState(false);
  const pullRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const strapRef = useRef<SVGSVGElement>(null);
  const dragStartYRef = useRef<number | null>(null);
  const emailId = useId();
  const passwordId = useId();

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || isDragging) return;
    const node = tiltRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;

    const rotateZ = (relX - 0.5) * -3.5;
    const rotateY = (relX - 0.5) * 6;
    const rotateX = (0.5 - relY) * 4;

    node.style.transform = `rotateZ(${rotateZ.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) rotateX(${rotateX.toFixed(2)}deg)`;

    if (strapRef.current) {
      // Strap flexes subtly in the opposite direction of the card hinge.
      strapRef.current.style.transform = `rotateZ(${(rotateZ * -0.35).toFixed(2)}deg)`;
    }
  }

  function handlePointerEnter(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    setIsTilting(true);
  }

  function handlePointerLeave() {
    setIsTilting(false);
    if (tiltRef.current) {
      tiltRef.current.style.transform = "rotateZ(0deg) rotateY(0deg) rotateX(0deg)";
    }
    if (strapRef.current) {
      strapRef.current.style.transform = "rotateZ(0deg)";
    }
  }

  function handleStrapPointerDown(event: React.PointerEvent<SVGSVGElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartYRef.current = event.clientY;
    setIsBouncing(false);
    setIsDragging(true);
  }

  function handleStrapPointerMove(event: React.PointerEvent<SVGSVGElement>) {
    if (dragStartYRef.current === null || !pullRef.current) return;
    const rawDelta = Math.max(0, event.clientY - dragStartYRef.current);
    // Gentle rubbery resistance so the strap can be pulled down up to ~38px.
    const damped = Math.min(38, rawDelta * 0.45);
    pullRef.current.style.setProperty("--pull-y", `${damped.toFixed(1)}px`);
    pullRef.current.style.transform = `translateY(${damped.toFixed(1)}px)`;
  }

  function handleStrapPointerUp() {
    if (dragStartYRef.current === null) return;
    dragStartYRef.current = null;
    setIsDragging(false);
    if (pullRef.current) {
      pullRef.current.style.transform = "";
    }
    setIsBouncing(true);
  }

  return (
    <div className={styles.stage}>
      <div className={styles.wrapper}>
        <div
          ref={pullRef}
          className={`${styles.pullLayer} ${isDragging ? styles.pullLayerDragging : ""} ${isBouncing ? styles.pullLayerBouncing : ""}`}
          onAnimationEnd={() => setIsBouncing(false)}
        >
        <div
          ref={tiltRef}
          className={`${styles.tiltLayer} ${isTilting ? styles.tiltLayerActive : ""}`}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {/* Lanyard ribbon, metal crimp, swivel clasp, and hook entering the punch slot */}
          <svg
            ref={strapRef}
            aria-label="Pull lanyard strap"
            role="presentation"
            viewBox="0 0 64 158"
            className={styles.lanyard}
            onPointerDown={handleStrapPointerDown}
            onPointerMove={handleStrapPointerMove}
            onPointerUp={handleStrapPointerUp}
            onPointerCancel={handleStrapPointerUp}
          >
            <defs>
              <pattern
                id="lanyard-stripe"
                width="14"
                height="14"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="14" height="14" fill="#d8f83f" />
                <rect width="6" height="14" fill="#b7de1d" />
              </pattern>
              <linearGradient id="ribbon-shade" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="rgba(0,0,0,0.16)" />
                <stop offset="22%" stopColor="rgba(255,255,255,0.25)" />
                <stop offset="78%" stopColor="rgba(255,255,255,0.06)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0.2)" />
              </linearGradient>
              <linearGradient id="metal-clamp" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#837ba3" />
                <stop offset="28%" stopColor="#e8e4f5" />
                <stop offset="55%" stopColor="#bdb6d8" />
                <stop offset="85%" stopColor="#f0edfa" />
                <stop offset="100%" stopColor="#6f6690" />
              </linearGradient>
              <linearGradient id="metal-hook" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#9d95bb" />
                <stop offset="45%" stopColor="#ece8f7" />
                <stop offset="100%" stopColor="#776e99" />
              </linearGradient>
              <linearGradient id="tab-loop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d8f83f" />
                <stop offset="100%" stopColor="#a7cc14" />
              </linearGradient>
            </defs>

            {/* Woven ribbon strap tapering slightly into the crimp */}
            <path d="M12 0 H52 L48 102 H16 Z" fill="url(#lanyard-stripe)" />
            <path d="M12 0 H52 L48 102 H16 Z" fill="url(#ribbon-shade)" />
            <path
              d="M15.5 0 L19 100 M48.5 0 L45 100"
              stroke="rgba(18,8,51,0.34)"
              strokeWidth="1"
              strokeDasharray="3 2.5"
            />
            <rect x="16" y="94" width="32" height="10" rx="2" fill="url(#tab-loop)" />
            <line
              x1="19"
              y1="98.5"
              x2="45"
              y2="98.5"
              stroke="rgba(18,8,51,0.42)"
              strokeWidth="1.2"
              strokeDasharray="2.5 2"
            />
            <rect x="14" y="101" width="36" height="12" rx="3" fill="url(#metal-clamp)" />
            <line
              x1="16"
              y1="103.5"
              x2="48"
              y2="103.5"
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="1"
            />
            <circle cx="21" cy="107" r="1.4" fill="#6d648f" />
            <circle cx="32" cy="107" r="1.4" fill="#6d648f" />
            <circle cx="43" cy="107" r="1.4" fill="#6d648f" />
            <rect x="27" y="112.5" width="10" height="8" rx="3" fill="url(#metal-clamp)" />
            <rect x="25" y="118" width="14" height="5" rx="2.5" fill="url(#metal-hook)" />
            <path
              d="M28 123 V148"
              stroke="rgba(18,8,51,0.38)"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M27.5 122.5 H36.5 V147 C36.5 149.5 34.5 151.5 32 151.5 C29.5 151.5 27.5 149.5 27.5 147 Z"
              fill="url(#metal-hook)"
            />
            <line
              x1="31"
              y1="124"
              x2="31"
              y2="148.5"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <line
              x1="27.5"
              y1="138"
              x2="36.5"
              y2="138"
              stroke="rgba(20,10,58,0.28)"
              strokeWidth="1"
            />
          </svg>

          <div className={styles.card}>
            <div className={styles.header}>
              <div aria-hidden="true" className={styles.slot} />

              <div className={styles.metaRow}>
                <span>{adminCopy.brand.name}</span>
                <span>Staff pass</span>
              </div>

              <h1 className={styles.title}>
                Admin
                <br />
                sign in
              </h1>

              <p className={styles.subtitle}>
                Authorized staff only. Sign in with your administrator credentials.
              </p>
            </div>

            <form action={formAction} className={styles.form} noValidate>
              {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

              {state.error ? (
                <div role="alert" className={styles.errorBanner}>
                  {state.error}
                </div>
              ) : null}

              <div className={styles.field}>
                <label htmlFor={emailId} className={styles.label}>
                  {copy.email}
                </label>
                <div className={styles.inputWrap}>
                  <input
                    id={emailId}
                    name="email"
                    type="email"
                    autoComplete="username"
                    className={styles.input}
                  />
                </div>
                {state.fieldErrors?.email ? (
                  <p className={styles.fieldError}>{state.fieldErrors.email}</p>
                ) : null}
              </div>

              <div className={styles.field}>
                <label htmlFor={passwordId} className={styles.label}>
                  {copy.password}
                </label>
                <div className={styles.inputWrap}>
                  <input
                    id={passwordId}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className={`${styles.input} ${styles.inputWithToggle}`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className={styles.toggleBtn}
                  >
                    {showPassword ? (
                      <HiOutlineEyeSlash className="size-4" />
                    ) : (
                      <HiOutlineEye className="size-4" />
                    )}
                  </button>
                </div>
                {state.fieldErrors?.password ? (
                  <p className={styles.fieldError}>{state.fieldErrors.password}</p>
                ) : null}
              </div>

              <button
                type="submit"
                disabled={isPending}
                className={styles.submitBtn}
              >
                {isPending ? (
                  <Spinner className="size-4" aria-label="Signing in" />
                ) : (
                  "Sign in to admin"
                )}
              </button>
            </form>

            <div className={styles.divider}>
              <div className={styles.dashedLine} />
            </div>

            <div className={styles.footer}>
              <p className={styles.footerNote}>
                Sessions expire after 8 hours or 30 minutes of inactivity.
              </p>
              <svg
                aria-hidden="true"
                viewBox="0 0 240 24"
                className={styles.barcode}
                preserveAspectRatio="none"
              >
                {BARCODE_BARS.map(([x, w]) => (
                  <rect key={x} x={x} y={0} width={w} height={24} fill="#140a3a" />
                ))}
              </svg>
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

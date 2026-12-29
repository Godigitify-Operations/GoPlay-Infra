"use client";

import { useEffect, useRef, useState } from "react";
import {
  LuBuilding2,
  LuCheck,
  LuCreditCard,
  LuLoaderCircle,
  LuLock,
  LuShieldCheck,
  LuSmartphone,
  LuX,
} from "react-icons/lu";

import { OTHER_BANKS, POPULAR_BANKS, UPI_APPS } from "@/content/shop-options";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import { DevTodoChip } from "../catalogue/dev-todo-chip";

export type OnlineMethodKey = "upi" | "card" | "netbanking";

type PaymentDialogProps = {
  open: boolean;
  initialMethod: OnlineMethodKey;
  totalPaise: number;
  onClose: () => void;
  onSuccess: (payload: {
    method: OnlineMethodKey;
    subMethod: string;
    paymentRef: string;
  }) => void;
};

/** Deterministic visual QR pattern SVG (sample preview — real QR comes from payment partner). */
function SampleQrSvg() {
  const cells = [
    "1111111010101111111",
    "1000001001001000001",
    "1011101011101011101",
    "1011101000101011101",
    "1011101010001011101",
    "1000001001101000001",
    "1111111010101111111",
    "0000000011000000000",
    "1011011100110101101",
    "0100100011001010010",
    "1110111010101101110",
    "0000000010010010011",
    "1111111011101001010",
    "1000001000110110101",
    "1011101011001001110",
    "1011101001010101001",
    "1011101010101011011",
    "1000001001100100100",
    "1111111010011011011",
  ];

  return (
    <svg
      viewBox="0 0 190 190"
      role="img"
      aria-label="Sample UPI QR code"
      className="size-[164px] rounded-[12px] border border-[#E6ECF2] bg-white p-2.5"
    >
      {cells.map((row, y) =>
        row.split("").map((ch, x) =>
          ch === "1" ? (
            <rect
              key={`${x}-${y}`}
              x={x * 10}
              y={y * 10}
              width="9"
              height="9"
              rx="1.5"
              fill="#142438"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}

function formatMmSs(totalSec: number): string {
  const safe = Math.max(0, totalSec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function PaymentDialog(props: PaymentDialogProps) {
  if (!props.open) return null;
  return (
    <PaymentDialogInner
      key={props.initialMethod}
      initialMethod={props.initialMethod}
      totalPaise={props.totalPaise}
      onClose={props.onClose}
      onSuccess={props.onSuccess}
    />
  );
}

function PaymentDialogInner({
  initialMethod,
  totalPaise,
  onClose,
  onSuccess,
}: Omit<PaymentDialogProps, "open">) {
  const [phase, setPhase] = useState<"opening" | "choose" | "waiting">(
    "opening",
  );
  const [tab, setTab] = useState<OnlineMethodKey>(initialMethod);
  const [timerSec, setTimerSec] = useState(299);
  const [error, setError] = useState<string | null>(null);

  // UPI state
  const [upiId, setUpiId] = useState("");
  const [upiApp, setUpiApp] = useState<string | null>(null);

  // Card state
  const [cardNum, setCardNum] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardName, setCardName] = useState("");

  // Net banking state
  const [bank, setBank] = useState<string>("HDFC");
  const [activeSubMethod, setActiveSubMethod] = useState("UPI");

  const closeRef = useRef<HTMLButtonElement | null>(null);
  const approveTimerRef = useRef<number>(0);

  // Opening spinner transitions into interactive payment screen.
  useEffect(() => {
    const openId = window.setTimeout(() => {
      setPhase("choose");
      closeRef.current?.focus();
    }, 700);

    return () => {
      window.clearTimeout(openId);
      window.clearTimeout(approveTimerRef.current);
    };
  }, []);

  // Countdown tick during choose (UPI) & waiting phases.
  useEffect(() => {
    if (phase === "opening") return;
    const id = window.setInterval(() => {
      setTimerSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Escape closes dialog.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function startWaiting(method: OnlineMethodKey, subMethod: string) {
    setError(null);
    setActiveSubMethod(subMethod);
    setPhase("waiting");
    setTimerSec(292);
    window.clearTimeout(approveTimerRef.current);
    approveTimerRef.current = window.setTimeout(() => {
      onSuccess({
        method,
        subMethod,
        paymentRef: `pay_SAMPLE${Math.floor(100 + Math.random() * 899)}`,
      });
    }, 2100);
  }

  function handleUpiSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!upiId.trim().includes("@")) {
      setError("Enter a valid UPI ID (e.g. name@upi).");
      return;
    }
    startWaiting("upi", upiId.trim());
  }

  function handleCardSubmit(e: React.FormEvent) {
    e.preventDefault();
    const digits = cardNum.replace(/\D/g, "");
    if (digits.length < 12) {
      setError("Enter a valid card number.");
      return;
    }
    if (!cardExpiry.includes("/") || cardExpiry.length < 4) {
      setError("Enter expiry as MM/YY.");
      return;
    }
    if (cardCvv.replace(/\D/g, "").length < 3) {
      setError("Enter a valid CVV.");
      return;
    }
    if (!cardName.trim()) {
      setError("Enter the name on the card.");
      return;
    }
    startWaiting("card", `Card •••• ${digits.slice(-4)}`);
  }

  function handleCancelWaiting() {
    window.clearTimeout(approveTimerRef.current);
    setPhase("choose");
  }

  const waitingTitle =
    tab === "upi"
      ? "Approve on your UPI app"
      : tab === "card"
        ? "Confirming your card payment"
        : `Completing payment with ${bank}`;

  const ringPct = Math.max(0, Math.min(100, (timerSec / 300) * 100));
  const ringCircumference = 2 * Math.PI * 36;
  const ringOffset = ringCircumference * (1 - ringPct / 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Secure payment screen"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="shop-scrim-in fixed inset-0 bg-[#0B1626]/65 backdrop-blur-[2px]"
      />

      {/* Dialog / Mobile Bottom Sheet */}
      <div className="ck-sheet-in relative z-10 flex max-h-[92vh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[26px] bg-white shadow-[0_28px_80px_-20px_rgba(11,22,38,0.45)] sm:rounded-[24px]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 bg-goplay-ink px-5 py-4 text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11.5px] font-bold tracking-[0.06em] text-goplay-yellow uppercase">
              <LuLock aria-hidden className="size-3.5" />
              <span>Secure payment screen</span>
            </div>
            <p className="mt-0.5 text-[20px] leading-tight font-extrabold tabular-nums">
              {formatInr(totalPaise)}{" "}
              <span className="text-[12px] font-semibold text-white/65">
                · GoPlay Infra
              </span>
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close payment screen"
            onClick={onClose}
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <LuX aria-hidden className="size-4.5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5">
          {phase === "opening" && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <LuLoaderCircle
                aria-hidden
                className="size-10 animate-spin text-goplay-blue"
              />
              <h2 className="mt-4 text-[18px] font-extrabold text-goplay-ink">
                Opening secure payment…
              </h2>
              <p className="mt-1.5 max-w-[300px] text-[13.5px] text-[#4A5B73]">
                Your order is saved. Items are held for 15 minutes.
              </p>
            </div>
          )}

          {phase === "choose" && (
            <div className="flex flex-col gap-4">
              {/* Method tabs */}
              <div
                role="tablist"
                aria-label="Payment partner methods"
                className="grid grid-cols-3 gap-1.5 rounded-[14px] bg-[#F1F4F8] p-1"
              >
                {(
                  [
                    { key: "upi", label: "UPI", Icon: LuSmartphone },
                    { key: "card", label: "Card", Icon: LuCreditCard },
                    { key: "netbanking", label: "Net banking", Icon: LuBuilding2 },
                  ] as const
                ).map(({ key, label, Icon }) => {
                  const active = tab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setTab(key);
                        setError(null);
                      }}
                      className={cn(
                        "inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] text-[12.5px] font-bold transition-colors",
                        active
                          ? "bg-white text-goplay-ink shadow-xs"
                          : "text-[#4A5B73] hover:text-goplay-ink",
                      )}
                    >
                      <Icon aria-hidden className="size-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* UPI Tab */}
              {tab === "upi" && (
                <div className="flex flex-col gap-4">
                  {/* Desktop QR */}
                  <div className="hidden flex-col items-center rounded-[16px] border border-[#E6ECF2] bg-[#F8FAFC] p-4 text-center sm:flex">
                    <SampleQrSvg />
                    <p className="mt-2.5 text-[13.5px] font-extrabold text-goplay-ink">
                      Scan with any UPI app
                    </p>
                    <p className="mt-0.5 text-[12px] font-semibold text-[#4A5B73] tabular-nums">
                      Code valid for {formatMmSs(timerSec)}
                    </p>
                    <button
                      type="button"
                      onClick={() => startWaiting("upi", "UPI QR")}
                      className="mt-3 inline-flex h-9 cursor-pointer items-center rounded-full bg-goplay-green px-4 text-[12.5px] font-extrabold text-white hover:bg-[#157A00]"
                    >
                      I&apos;ve scanned · Verify payment
                    </button>
                  </div>

                  {/* Mobile quick apps */}
                  <div className="sm:hidden">
                    <p className="text-[13px] font-extrabold text-goplay-ink">
                      Pay with a UPI app
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {UPI_APPS.map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => {
                            setUpiApp(app);
                            startWaiting("upi", app);
                          }}
                          className={cn(
                            "flex h-11 cursor-pointer items-center justify-center rounded-[12px] border-2 text-[13.5px] font-bold transition-colors",
                            upiApp === app
                              ? "border-goplay-blue bg-[#F5F8FF] text-goplay-blue"
                              : "border-[#E3E9EF] bg-white text-goplay-ink",
                          )}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-[11.5px] font-bold text-[#8A96A5]">
                    <span className="h-px flex-1 bg-[#E6ECF2]" />
                    <span>OR</span>
                    <span className="h-px flex-1 bg-[#E6ECF2]" />
                  </div>

                  <form onSubmit={handleUpiSubmit} className="flex flex-col gap-2.5">
                    <label className="flex flex-col gap-1">
                      <span className="text-[12.5px] font-bold text-goplay-ink">
                        Enter UPI ID
                      </span>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value);
                          setError(null);
                        }}
                        placeholder="ravi@okicici"
                        className="h-11 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3.5 text-[14px] text-goplay-ink outline-none focus:border-goplay-blue"
                      />
                    </label>
                    {error && (
                      <p role="alert" className="text-[12px] font-bold text-goplay-red">
                        {error}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-goplay-green px-6 text-[14.5px] font-extrabold text-white hover:bg-[#157A00]"
                    >
                      Verify and pay
                    </button>
                  </form>
                </div>
              )}

              {/* Card Tab */}
              {tab === "card" && (
                <form onSubmit={handleCardSubmit} className="flex flex-col gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-bold text-goplay-ink">
                      Card number
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={19}
                      value={cardNum}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, "").slice(0, 16);
                        const grouped = raw.replace(/(.{4})/g, "$1 ").trim();
                        setCardNum(grouped);
                        setError(null);
                      }}
                      placeholder="4111 1111 1111 1111"
                      className="h-11 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3.5 text-[14px] font-semibold tracking-wider text-goplay-ink tabular-nums outline-none focus:border-goplay-blue"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-bold text-goplay-ink">
                        Expiry (MM/YY)
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => {
                          let raw = e.target.value.replace(/\D/g, "").slice(0, 4);
                          if (raw.length > 2) {
                            raw = `${raw.slice(0, 2)}/${raw.slice(2)}`;
                          }
                          setCardExpiry(raw);
                          setError(null);
                        }}
                        placeholder="08/29"
                        className="h-11 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3.5 text-[14px] text-goplay-ink tabular-nums outline-none focus:border-goplay-blue"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[12px] font-bold text-goplay-ink">
                        CVV
                      </span>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => {
                          setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4));
                          setError(null);
                        }}
                        placeholder="123"
                        className="h-11 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3.5 text-[14px] text-goplay-ink tabular-nums outline-none focus:border-goplay-blue"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-bold text-goplay-ink">
                      Name on card
                    </span>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => {
                        setCardName(e.target.value);
                        setError(null);
                      }}
                      placeholder="Ravi Verma"
                      className="h-11 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3.5 text-[14px] text-goplay-ink outline-none focus:border-goplay-blue"
                    />
                  </label>

                  {error && (
                    <p role="alert" className="text-[12px] font-bold text-goplay-red">
                      {error}
                    </p>
                  )}

                  <p className="flex items-start gap-2 rounded-[10px] bg-goplay-paper px-3 py-2 text-[11.5px] text-[#4A5B73]">
                    <LuShieldCheck
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-goplay-green"
                    />
                    <span>
                      Demo screen only. In production, card numbers stay with
                      our secure payment partner.
                    </span>
                  </p>

                  <button
                    type="submit"
                    className="inline-flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-goplay-green px-6 text-[14.5px] font-extrabold text-white hover:bg-[#157A00]"
                  >
                    <LuLock aria-hidden className="size-4" />
                    <span>Pay {formatInr(totalPaise)}</span>
                  </button>
                </form>
              )}

              {/* Net Banking Tab */}
              {tab === "netbanking" && (
                <div className="flex flex-col gap-3.5">
                  <div>
                    <p className="text-[12px] font-bold text-goplay-ink">
                      Popular banks
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {POPULAR_BANKS.map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setBank(b)}
                          className={cn(
                            "flex h-11 cursor-pointer items-center justify-center rounded-[12px] border-2 text-[13px] font-bold transition-colors",
                            bank === b
                              ? "border-goplay-blue bg-[#F5F8FF] text-goplay-blue"
                              : "border-[#E3E9EF] bg-white text-goplay-ink",
                          )}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-bold text-goplay-ink">
                      Or choose another bank
                    </span>
                    <select
                      value={
                        (POPULAR_BANKS as readonly string[]).includes(bank)
                          ? ""
                          : bank
                      }
                      onChange={(e) => {
                        if (e.target.value) setBank(e.target.value);
                      }}
                      className="h-11 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3 text-[13.5px] text-goplay-ink outline-none focus:border-goplay-blue"
                    >
                      <option value="">Select bank…</option>
                      {OTHER_BANKS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={() => startWaiting("netbanking", `${bank} Net banking`)}
                    className="inline-flex h-12 cursor-pointer items-center justify-center rounded-full bg-goplay-green px-6 text-[14.5px] font-extrabold text-white hover:bg-[#157A00]"
                  >
                    Go to {bank}
                  </button>
                </div>
              )}

              <p className="text-center text-[11px] text-[#8A96A5]">
                Demo gateway screen <DevTodoChip label="TODO: Razorpay?" />
              </p>
            </div>
          )}

          {phase === "waiting" && (
            <div className="flex flex-col items-center py-6 text-center">
              {/* Countdown ring */}
              <div className="relative flex size-[88px] items-center justify-center">
                <svg
                  viewBox="0 0 88 88"
                  className="-rotate-90 size-full"
                  aria-hidden="true"
                >
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    fill="none"
                    stroke="#E6ECF2"
                    strokeWidth="6"
                  />
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    fill="none"
                    stroke="#1B9800"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-[stroke-dashoffset] duration-1000 linear"
                  />
                </svg>
                <span className="absolute text-[16px] font-extrabold text-goplay-ink tabular-nums">
                  {formatMmSs(timerSec)}
                </span>
              </div>

              <h2 className="mt-4 text-[18px] font-extrabold text-goplay-ink">
                {waitingTitle}
              </h2>
              <p className="mt-1 text-[13px] text-[#4A5B73]">
                {activeSubMethod}
              </p>

              <ul className="mt-5 flex w-full max-w-[300px] flex-col gap-2.5 rounded-[16px] border border-[#E6ECF2] bg-[#F8FAFC] p-4 text-left text-[13px]">
                <li className="flex items-center gap-2.5 font-bold text-[#146E00]">
                  <span className="flex size-5 items-center justify-center rounded-full bg-goplay-green text-white">
                    <LuCheck aria-hidden className="size-3" strokeWidth={3} />
                  </span>
                  <span>Request sent</span>
                </li>
                <li className="flex items-center gap-2.5 font-bold text-goplay-ink">
                  <LuLoaderCircle
                    aria-hidden
                    className="size-5 animate-spin text-goplay-blue"
                  />
                  <span>Waiting for your approval</span>
                </li>
                <li className="flex items-center gap-2.5 font-medium text-[#8A96A5]">
                  <span className="size-5 rounded-full border-2 border-[#CBD5E1]" />
                  <span>Then you see your order</span>
                </li>
              </ul>

              <p className="mt-4 text-[12px] text-[#64748B]">
                Please don&apos;t close this page
              </p>

              <button
                type="button"
                onClick={handleCancelWaiting}
                className="mt-3 cursor-pointer text-[13px] font-bold text-goplay-blue hover:underline"
              >
                Cancel payment
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

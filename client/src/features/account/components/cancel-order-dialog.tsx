"use client";

import { useEffect, useRef, useState } from "react";
import { LuX } from "react-icons/lu";

import { DevTodoChip } from "@/components/shared/dev-todo-chip";
import { CANCEL_REASONS } from "@/content/shop-options";

type CancelOrderDialogProps = {
  open: boolean;
  orderId: string;
  hasPersonalised: boolean;
  paymentMethodLabel: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

export function CancelOrderDialog(props: CancelOrderDialogProps) {
  if (!props.open) return null;
  return (
    <CancelOrderDialogInner
      key={props.orderId}
      orderId={props.orderId}
      hasPersonalised={props.hasPersonalised}
      paymentMethodLabel={props.paymentMethodLabel}
      onClose={props.onClose}
      onConfirm={props.onConfirm}
    />
  );
}

function CancelOrderDialogInner({
  orderId,
  hasPersonalised,
  paymentMethodLabel,
  onClose,
  onConfirm,
}: Omit<CancelOrderDialogProps, "open">) {
  const [reason, setReason] = useState<string>(CANCEL_REASONS[0]);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const keepBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    openerRef.current = document.activeElement as HTMLElement | null;
    keepBtnRef.current?.focus();

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      openerRef.current?.focus();
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-order-title"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="shop-scrim-in fixed inset-0 bg-[#0B1626]/60 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        className="ck-sheet-in relative z-10 w-full max-w-[460px] rounded-t-[24px] bg-white p-5 shadow-[0_28px_80px_-20px_rgba(11,22,38,0.45)] sm:rounded-[24px] sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="cancel-order-title"
              className="text-[20px] font-extrabold text-goplay-ink"
            >
              Cancel this order?
            </h2>
            <p className="mt-0.5 text-[12.5px] font-bold text-[#64748B] tabular-nums">
              Order {orderId}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close cancel dialog"
            onClick={onClose}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F4F8] hover:text-goplay-ink"
          >
            <LuX aria-hidden className="size-4.5" />
          </button>
        </div>

        <p className="mt-3 text-[13.5px] leading-relaxed text-[#4A5B73]">
          {hasPersonalised ? (
            <>
              Printing may already have started, so personalised items may not
              be cancellable <DevTodoChip label="TODO rule" />. Plain items can
              be cancelled until packing.
            </>
          ) : (
            "Plain items can be cancelled until packing begins."
          )}
        </p>

        <label className="mt-4 flex flex-col gap-1.5">
          <span className="text-[12.5px] font-bold text-goplay-ink">
            Reason for cancelling
          </span>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="h-11 rounded-[12px] border-2 border-[#DCE3EA] bg-white px-3 text-[14px] font-medium text-goplay-ink outline-none focus:border-goplay-blue"
          >
            {CANCEL_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>

        <p className="mt-3.5 rounded-[12px] bg-goplay-paper px-3.5 py-2.5 text-[12.5px] text-[#4A5B73]">
          Refund goes back to the {paymentMethodLabel} you paid with{" "}
          <DevTodoChip label="TODO days" />.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={keepBtnRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#DCE3EA] bg-white px-6 text-[13.5px] font-bold text-goplay-ink hover:border-goplay-ink"
          >
            Keep order
          </button>
          <button
            type="button"
            onClick={() => onConfirm(reason)}
            className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-goplay-red px-6 text-[13.5px] font-extrabold text-white hover:bg-[#C81B26]"
          >
            Cancel order
          </button>
        </div>
      </div>
    </div>
  );
}

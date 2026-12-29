"use client";

import { useEffect, useRef, useState } from "react";
import { LuPlus, LuX } from "react-icons/lu";

import { AddressFormCard } from "@/components/shared/address-form-card";
import type { SavedAddress } from "@/lib/shop-types";
import { cn } from "@/lib/utils";

import { useAccountAddresses } from "../account-store";

function RemoveAddressDialog({
  address,
  onClose,
  onConfirm,
}: {
  address: SavedAddress;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const keepRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    openerRef.current = document.activeElement as HTMLElement | null;
    keepRef.current?.focus();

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
      aria-labelledby="remove-address-title"
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="shop-scrim-in fixed inset-0 bg-[#0B1626]/60 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        className="ck-sheet-in relative z-10 w-full max-w-[400px] rounded-t-[24px] bg-white p-5 shadow-[0_28px_80px_-20px_rgba(11,22,38,0.45)] sm:rounded-[24px] sm:p-6"
      >
        <div className="flex items-start justify-between gap-2">
          <h2
            id="remove-address-title"
            className="text-[19px] font-extrabold text-goplay-ink"
          >
            Remove this address?
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-[#64748B] hover:bg-[#F1F4F8]"
          >
            <LuX aria-hidden className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-[13.5px] leading-relaxed text-[#4A5B73]">
          <strong className="font-bold text-goplay-ink">
            {address.placeName}
          </strong>{" "}
          · {address.line1}, {address.city} {address.pincode}
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            ref={keepRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 cursor-pointer items-center rounded-full border border-[#DCE3EA] bg-white px-5 text-[13px] font-bold text-goplay-ink hover:border-goplay-ink"
          >
            Keep
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-10 cursor-pointer items-center rounded-full bg-goplay-red px-5 text-[13px] font-extrabold text-white hover:bg-[#C81B26]"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

export function AddressesView() {
  const { addresses, setDefault, addAddress, updateAddress, removeAddress } =
    useAccountAddresses();

  const [editing, setEditing] = useState<SavedAddress | "new" | null>(null);
  const [removing, setRemoving] = useState<SavedAddress | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function showNotice(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3000);
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[30px] leading-tight font-extrabold tracking-[-0.03em] text-goplay-ink sm:text-[34px]">
          Addresses
        </h1>
        <p className="mt-1 text-[14.5px] text-[#4A5B73]">
          Used at checkout. The default one is picked first.
        </p>
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-[12px] bg-[#EEF9EB] px-4 py-2.5 text-[13px] font-bold text-[#146E00]"
        >
          {notice}
        </p>
      )}

      {/* Reused checkout address form when adding or editing */}
      {editing && (
        <AddressFormCard
          initial={editing === "new" ? null : editing}
          submitLabel="Save address"
          onCancel={() => setEditing(null)}
          onSave={(saved) => {
            if (editing === "new") {
              addAddress(saved);
              showNotice("Address added.");
            } else {
              updateAddress(saved);
              showNotice("Address updated.");
            }
            setEditing(null);
          }}
        />
      )}

      {/* Grid: 3 cols desktop, 1 col mobile */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {addresses.map((addr, idx) => (
          <article
            key={addr.id}
            style={{ animationDelay: `${idx * 60}ms` }}
            className={cn(
              "acc-rise flex flex-col justify-between rounded-[20px] bg-white p-5",
              addr.isDefault
                ? "border-2 border-goplay-blue"
                : "border border-[#E6ECF2]",
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-[#EEF2F6] px-2 py-0.5 text-[10.5px] font-extrabold tracking-[0.06em] text-[#4A5B73]">
                  {addr.label}
                </span>
                {addr.isDefault && (
                  <span className="rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-extrabold text-goplay-blue">
                    Default
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-[15px] font-extrabold text-goplay-ink">
                {addr.placeName}
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#4A5B73]">
                {addr.line1}
                {addr.line2 ? `, ${addr.line2}` : ""}
                <br />
                {addr.city}, {addr.state} {addr.pincode}
                <br />
                {addr.contactName} · {addr.phone}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] font-bold">
              <button
                type="button"
                onClick={() => setEditing(addr)}
                className="cursor-pointer text-goplay-blue hover:underline"
              >
                Edit
              </button>
              {!addr.isDefault && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDefault(addr.id);
                      showNotice(`${addr.placeName} set as default.`);
                    }}
                    className="cursor-pointer text-goplay-blue hover:underline"
                  >
                    Set as default
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoving(addr)}
                    className="cursor-pointer text-goplay-red hover:underline"
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
          </article>
        ))}

        {/* Add new dashed card */}
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="acc-rise flex min-h-[188px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[20px] border-2 border-dashed border-[#CBD5E1] bg-white p-6 text-center transition-colors hover:border-goplay-blue hover:bg-[#F5F8FF]"
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-goplay-ink text-white">
            <LuPlus aria-hidden className="size-5" />
          </span>
          <span className="text-[14.5px] font-extrabold text-goplay-ink">
            Add a new address
          </span>
        </button>
      </div>

      {removing && (
        <RemoveAddressDialog
          address={removing}
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            removeAddress(removing.id);
            showNotice("Address removed.");
            setRemoving(null);
          }}
        />
      )}
    </div>
  );
}

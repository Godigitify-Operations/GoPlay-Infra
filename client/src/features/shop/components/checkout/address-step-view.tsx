"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { routes } from "@/config/routes";

import { useCartItems } from "../../cart-store";
import {
  updateCheckoutState,
  useCheckoutHydrated,
  useCheckoutState,
} from "../../checkout-store";
import { AddressStep } from "./address-step";
import { CheckoutShell } from "./checkout-shell";

export function AddressStepView() {
  const router = useRouter();
  const hydrated = useCheckoutHydrated();
  const items = useCartItems();
  const state = useCheckoutState();
  const firstFieldRef = useRef<HTMLInputElement | null>(null);

  // Route guards: empty cart → /cart, not logged in → /checkout/login
  useEffect(() => {
    if (!hydrated) return;
    if (items.length === 0) {
      router.replace(routes.public.cart);
      return;
    }
    if (!state.user) {
      router.replace(routes.public.checkoutLogin);
    }
  }, [hydrated, items.length, state.user, router]);

  useEffect(() => {
    if (!hydrated || !state.user) return;
    const id = window.setTimeout(() => firstFieldRef.current?.focus(), 100);
    return () => window.clearTimeout(id);
  }, [hydrated, state.user]);

  if (!hydrated || items.length === 0 || !state.user) {
    return null;
  }

  return (
    <CheckoutShell
      step="address"
      title="Delivery address"
      subtitle="Where should we deliver this order?"
      mobileAction={{
        label: "Deliver here",
        onClick: () => document.getElementById("co-address-submit")?.click(),
      }}
    >
      <div className="rounded-[24px] border border-[#E6ECF2] bg-white p-5 sm:p-7">
        <AddressStep
          addresses={state.addresses}
          selectedId={state.selectedAddressId}
          onSelectAddress={(id) =>
            updateCheckoutState({ selectedAddressId: id })
          }
          onAddAddress={(addr) =>
            updateCheckoutState((prev) => ({
              ...prev,
              addresses: [addr, ...prev.addresses],
              selectedAddressId: addr.id,
            }))
          }
          onUpdateAddress={(updated) =>
            updateCheckoutState((prev) => ({
              ...prev,
              addresses: prev.addresses.map((a) =>
                a.id === updated.id ? updated : a,
              ),
              selectedAddressId: updated.id,
            }))
          }
          gst={state.gst}
          onChangeGst={(gst) => updateCheckoutState({ gst })}
          onDeliverHere={(addr) => {
            updateCheckoutState({
              chosenAddress: addr,
              selectedAddressId: addr.id,
            });
            router.push(routes.public.checkoutSummary);
          }}
          firstFieldRef={firstFieldRef}
        />
      </div>
    </CheckoutShell>
  );
}

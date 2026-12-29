"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { routes } from "@/config/routes";
import { useCartItems } from "@/features/shop/cart-store";
import {
  useCheckoutHydrated,
  useCheckoutState,
} from "@/features/shop/checkout-store";

export default function CheckoutRedirectPage() {
  const router = useRouter();
  const hydrated = useCheckoutHydrated();
  const items = useCartItems();
  const state = useCheckoutState();

  useEffect(() => {
    if (!hydrated) return;
    if (items.length === 0) {
      router.replace(routes.public.cart);
      return;
    }
    if (!state.user) {
      router.replace(routes.public.checkoutLogin);
      return;
    }
    if (!state.chosenAddress) {
      router.replace(routes.public.checkoutAddress);
      return;
    }
    router.replace(routes.public.checkoutSummary);
  }, [hydrated, items.length, state.user, state.chosenAddress, router]);

  return null;
}

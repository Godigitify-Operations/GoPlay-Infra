import type { Metadata } from "next";

import { AddressStepView } from "@/features/shop/components/checkout/address-step-view";

export const metadata: Metadata = {
  title: "Delivery address — Checkout — GoPlay Shop",
  description:
    "Choose or add a delivery address and optional GST invoice details.",
};

export default function CheckoutAddressPage() {
  return <AddressStepView />;
}

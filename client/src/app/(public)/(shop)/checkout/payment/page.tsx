import type { Metadata } from "next";

import { PaymentStepView } from "@/features/shop/components/checkout/payment-step-view";

export const metadata: Metadata = {
  title: "Payment — Checkout — GoPlay Shop",
  description: "Choose how you want to pay for your GoPlay Shop order.",
};

export default function CheckoutPaymentPage() {
  return <PaymentStepView />;
}

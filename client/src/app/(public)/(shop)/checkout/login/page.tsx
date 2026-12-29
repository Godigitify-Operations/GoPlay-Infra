import type { Metadata } from "next";

import { LoginStepView } from "@/features/shop/components/checkout/login-step-view";

export const metadata: Metadata = {
  title: "Log in — Checkout — GoPlay Shop",
  description: "Sign in with your email to complete your GoPlay Shop order.",
};

export default function CheckoutLoginPage() {
  return <LoginStepView />;
}

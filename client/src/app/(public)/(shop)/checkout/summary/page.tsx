import type { Metadata } from "next";

import { SummaryStepView } from "@/features/shop/components/checkout/summary-step-view";

export const metadata: Metadata = {
  title: "Review your order — Checkout — GoPlay Shop",
  description:
    "Review your items, personalisation details, and delivery address before paying.",
};

export default function CheckoutSummaryPage() {
  return <SummaryStepView />;
}

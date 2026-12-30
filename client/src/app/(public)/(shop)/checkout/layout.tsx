import { CheckoutFrame } from "@/features/shop/components/checkout/checkout-shell";

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CheckoutFrame>{children}</CheckoutFrame>;
}

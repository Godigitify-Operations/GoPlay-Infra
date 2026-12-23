import type { Metadata } from "next";

import { ShopSoon } from "@/components/sections/shop-soon";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

// TODO(Part D): customer login. Also where /cart sends visitors who aren't logged in (proxy.ts).
export default function LoginPage() {
  return (
    <ShopSoon
      title="Log in"
      intro="Customer accounts and the cart open together with the online shop. Until then, ask us for a quote and we will share prices."
    />
  );
}

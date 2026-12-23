import type { Metadata } from "next";

import { ShopSoon } from "@/components/sections/shop-soon";

export const metadata: Metadata = { title: "Track order", robots: { index: false } };

// TODO(Part D): order tracking.
export default function TrackOrderPage() {
  return (
    <ShopSoon
      title="Track order"
      intro="Order tracking opens together with the online shop. For a project or order in progress, contact us."
    />
  );
}

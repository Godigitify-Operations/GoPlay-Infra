import type { Metadata } from "next";

import { CartPageView } from "@/features/shop/components/cart/cart-page-view";
import { getCartPageData } from "@/features/shop/queries";

export const metadata: Metadata = {
  title: "Your cart — GoPlay Shop",
  description: "Review your items, apply coupons, and continue to checkout.",
};

export default async function CartPage() {
  const { recommended, publicCoupons } = await getCartPageData();
  return (
    <CartPageView recommended={recommended} publicCoupons={publicCoupons} />
  );
}

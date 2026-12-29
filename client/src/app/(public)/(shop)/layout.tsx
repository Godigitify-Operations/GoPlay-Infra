import { CartToast } from "@/features/shop/components/cart/cart-toast";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <CartToast />
    </>
  );
}

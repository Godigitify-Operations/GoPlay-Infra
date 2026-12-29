import type { Metadata } from "next";
import { Suspense } from "react";

import { OrderStatusView } from "@/features/shop/components/orders/order-status-view";

export const metadata: Metadata = {
  title: "Order status — GoPlay Shop",
  description:
    "View your GoPlay Shop order status, items, delivery details, and invoice information.",
};

type OrderPageProps = {
  params: Promise<{ id: string }>;
};

async function OrderLoader({ params }: OrderPageProps) {
  const { id } = await params;
  return <OrderStatusView orderId={decodeURIComponent(id)} />;
}

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1280px] px-4 py-20 text-center text-[14px] text-[#64748B]">
          Loading order…
        </div>
      }
    >
      <OrderLoader params={params} />
    </Suspense>
  );
}

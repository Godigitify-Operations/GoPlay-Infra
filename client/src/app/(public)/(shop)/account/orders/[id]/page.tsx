import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountOrderDetailView } from "@/features/account/components/account-order-detail-view";

export const metadata: Metadata = {
  title: "Order details — My account — GoPlay Shop",
  description: "Track your order, view personalisation details, and download your invoice.",
};

type Props = {
  params: Promise<{ id: string }>;
};

async function OrderDetailLoader({ params }: Props) {
  const { id } = await params;
  return <AccountOrderDetailView orderId={decodeURIComponent(id)} />;
}

export default function AccountOrderDetailPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-[14px] text-[#64748B]">
          Loading order details…
        </div>
      }
    >
      <OrderDetailLoader params={params} />
    </Suspense>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";

import { OrderReturnView } from "@/features/account/components/order-return-view";

export const metadata: Metadata = {
  title: "Return or replace — My account — GoPlay Shop",
  description: "Request a return or replacement for an eligible delivered order.",
};

type Props = {
  params: Promise<{ id: string }>;
};

async function ReturnLoader({ params }: Props) {
  const { id } = await params;
  return <OrderReturnView orderId={decodeURIComponent(id)} />;
}

export default function OrderReturnPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-[14px] text-[#64748B]">
          Loading return options…
        </div>
      }
    >
      <ReturnLoader params={params} />
    </Suspense>
  );
}

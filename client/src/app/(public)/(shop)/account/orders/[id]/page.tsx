import type { Metadata } from "next";

import { EmptyState } from "@/components/sections/empty-state";
import { accountCopy as copy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.orderDetail };

export default function OrderDetailPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{pageTitles.orderDetail}</h1>
      <EmptyState title={copy.orderPendingTitle} text={copy.orderPendingText} />
    </>
  );
}

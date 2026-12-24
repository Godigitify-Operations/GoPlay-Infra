import type { Metadata } from "next";

import { EmptyState } from "@/components/sections/empty-state";
import { routes } from "@/config/routes";
import { accountCopy as copy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.account };

export default function AccountPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{pageTitles.account}</h1>
      <EmptyState
        title={copy.ordersEmptyTitle}
        text={copy.ordersEmptyText}
        href={routes.public.shop}
        action={copy.browse}
      />
    </>
  );
}

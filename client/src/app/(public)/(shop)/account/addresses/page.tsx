import type { Metadata } from "next";

import { EmptyState } from "@/components/sections/empty-state";
import { FormField } from "@/components/sections/form-field";
import { Button } from "@/components/ui/button";
import { accountCopy as copy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";
import { shopCopy } from "@/content/en/shop";

export const metadata: Metadata = { title: pageTitles.addresses };

export default function AddressesPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{pageTitles.addresses}</h1>
      <EmptyState title={copy.addressesEmptyTitle} text={copy.addressesEmptyText} />
      <form className="flex flex-col gap-5 rounded-xl border bg-card p-6">
        <h2 className="text-xl font-semibold">{copy.addAddress}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label={shopCopy.fullName} autoComplete="name" />
          <FormField label={shopCopy.phone} type="tel" autoComplete="tel" />
          <FormField label={shopCopy.addressLine} autoComplete="street-address" />
          <FormField label={shopCopy.city} autoComplete="address-level2" />
          <FormField label={shopCopy.pincode} autoComplete="postal-code" />
        </div>
        <Button type="button" className="h-11 self-start px-5 text-base">
          {copy.saveAddress}
        </Button>
      </form>
    </>
  );
}

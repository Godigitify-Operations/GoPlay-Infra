import type { Metadata } from "next";

import { FormField } from "@/components/sections/form-field";
import { Button } from "@/components/ui/button";
import { accountCopy as copy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.orderReturn };

export default function OrderReturnPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{pageTitles.orderReturn}</h1>
      <form className="flex flex-col gap-5 rounded-xl border bg-card p-6">
        <FormField label={copy.returnReason} options={copy.returnReasons} />
        <FormField label={copy.returnMore} type="textarea" optional />
        <Button type="button" className="h-11 self-start px-5 text-base">
          {copy.sendReturn}
        </Button>
      </form>
    </>
  );
}

import type { Metadata } from "next";

import { FormField } from "@/components/sections/form-field";
import { Button } from "@/components/ui/button";
import { accountCopy as copy, authCopy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";

export const metadata: Metadata = { title: pageTitles.profile };

export default function ProfilePage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{pageTitles.profile}</h1>
      <form className="flex flex-col gap-5 rounded-xl border bg-card p-6">
        <h2 className="text-xl font-semibold">{copy.details}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label={authCopy.name} autoComplete="name" />
          <FormField label={authCopy.phone} type="tel" autoComplete="tel" />
          <FormField label={authCopy.email} type="email" autoComplete="email" />
        </div>
        <Button type="button" className="h-11 self-start px-5 text-base">
          {copy.saveDetails}
        </Button>
      </form>
      <form className="flex flex-col gap-5 rounded-xl border bg-card p-6">
        <h2 className="text-xl font-semibold">{copy.changePassword}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            label={copy.currentPassword}
            type="password"
            autoComplete="current-password"
          />
          <FormField
            label={copy.newPassword}
            type="password"
            autoComplete="new-password"
          />
        </div>
        <Button type="button" className="h-11 self-start px-5 text-base">
          {copy.changePassword}
        </Button>
      </form>
    </>
  );
}

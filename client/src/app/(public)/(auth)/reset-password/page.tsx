import type { Metadata } from "next";

import { FormField } from "@/components/sections/form-field";
import { authCopy as copy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";
import { AuthCard } from "@/features/auth/components/auth-card";

export const metadata: Metadata = { title: pageTitles.resetPassword };

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title={pageTitles.resetPassword}
      text={copy.reset.text}
      submit={copy.reset.submit}
    >
      <FormField label={copy.password} type="password" autoComplete="new-password" />
      <FormField label={copy.repeatPassword} type="password" autoComplete="new-password" />
    </AuthCard>
  );
}

import type { Metadata } from "next";

import { FormField } from "@/components/sections/form-field";
import { routes } from "@/config/routes";
import { authCopy as copy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";
import { AuthCard } from "@/features/auth/components/auth-card";

export const metadata: Metadata = { title: pageTitles.forgotPassword };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title={pageTitles.forgotPassword}
      text={copy.forgot.text}
      submit={copy.forgot.submit}
      links={[
        { label: copy.forgot.back, href: routes.public.login },
      ]}
    >
      <FormField label={copy.email} type="email" autoComplete="email" />
    </AuthCard>
  );
}

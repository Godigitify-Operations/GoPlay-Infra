import type { Metadata } from "next";

import { FormField } from "@/components/sections/form-field";
import { routes } from "@/config/routes";
import { authCopy as copy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";
import { AuthCard } from "@/features/auth/components/auth-card";

export const metadata: Metadata = { title: pageTitles.login };

export default function LoginPage() {
  return (
    <AuthCard
      title={pageTitles.login}
      text={copy.login.text}
      submit={copy.login.submit}
      links={[
        { label: copy.login.forgot, href: routes.public.forgotPassword },
        { label: copy.login.register, href: routes.public.register },
      ]}
    >
      <FormField label={copy.email} type="email" autoComplete="email" />
      <FormField label={copy.password} type="password" autoComplete="current-password" />
    </AuthCard>
  );
}

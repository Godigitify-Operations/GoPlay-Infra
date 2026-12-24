import type { Metadata } from "next";

import { FormField } from "@/components/sections/form-field";
import { routes } from "@/config/routes";
import { authCopy as copy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";
import { AuthCard } from "@/features/auth/components/auth-card";

export const metadata: Metadata = { title: pageTitles.register };

export default function RegisterPage() {
  return (
    <AuthCard
      title={pageTitles.register}
      text={copy.register.text}
      submit={copy.register.submit}
      links={[
        { label: copy.register.login, href: routes.public.login },
      ]}
    >
      <FormField label={copy.name} autoComplete="name" />
      <FormField label={copy.email} type="email" autoComplete="email" />
      <FormField label={copy.phone} type="tel" autoComplete="tel" />
      <FormField label={copy.password} type="password" autoComplete="new-password" />
    </AuthCard>
  );
}

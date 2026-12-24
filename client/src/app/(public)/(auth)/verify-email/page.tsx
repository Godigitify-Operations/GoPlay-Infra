import type { Metadata } from "next";

import { FormField } from "@/components/sections/form-field";
import { routes } from "@/config/routes";
import { authCopy as copy } from "@/content/en/account";
import { pageTitles } from "@/content/en/pages";
import { AuthCard } from "@/features/auth/components/auth-card";

export const metadata: Metadata = { title: pageTitles.verifyEmail };

export default function VerifyEmailPage() {
  return (
    <AuthCard
      title={pageTitles.verifyEmail}
      text={copy.verify.text}
      submit={copy.verify.submit}
      links={[
        { label: copy.verify.back, href: routes.public.login },
      ]}
    >
      <FormField label={copy.code} autoComplete="one-time-code" />
    </AuthCard>
  );
}

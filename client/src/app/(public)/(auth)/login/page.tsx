import type { Metadata } from "next";
import { Suspense } from "react";

import { pageTitles } from "@/content/en/pages";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: pageTitles.login };

type LoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

async function LoginFormWithNext({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;
  return <LoginForm nextPath={typeof next === "string" ? next : undefined} />;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<LoginForm />}>
      <LoginFormWithNext searchParams={searchParams} />
    </Suspense>
  );
}

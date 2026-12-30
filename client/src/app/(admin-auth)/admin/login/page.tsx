import type { Metadata } from "next";
import { Suspense } from "react";

import { adminCopy } from "@/content/en/admin";
import { AdminLoginForm } from "@/features/auth/components/admin-login-form";

export const metadata: Metadata = {
  title: `Admin Sign In | ${adminCopy.brand.name} ${adminCopy.brand.panelLabel}`,
  robots: { index: false, follow: false },
};

type AdminLoginPageProps = {
  searchParams: Promise<{ next?: string }>;
};

async function AdminLoginFormWithNext({
  searchParams,
}: AdminLoginPageProps) {
  const { next } = await searchParams;
  return (
    <AdminLoginForm nextPath={typeof next === "string" ? next : undefined} />
  );
}

export default function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  return (
    <Suspense fallback={<AdminLoginForm />}>
      <AdminLoginFormWithNext searchParams={searchParams} />
    </Suspense>
  );
}

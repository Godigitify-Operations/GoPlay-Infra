import type { Metadata } from "next";

import { pageTitles } from "@/content/en/pages";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: pageTitles.login };

export default function LoginPage() {
  return <LoginForm />;
}

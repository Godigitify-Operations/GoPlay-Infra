import { Suspense } from "react";

import { AccountShell } from "@/features/account/components/account-shell";
import { requireSession } from "@/server/session";

async function GuardedAccountContent({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireSession();

  return <AccountShell>{children}</AccountShell>;
}

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <GuardedAccountContent>{children}</GuardedAccountContent>
    </Suspense>
  );
}

import { AccountShell } from "@/features/account/components/account-shell";
import { requireSession } from "@/server/session";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireSession();

  return <AccountShell>{children}</AccountShell>;
}

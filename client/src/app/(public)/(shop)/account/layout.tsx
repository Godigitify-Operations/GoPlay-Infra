import { AccountNav } from "@/features/account/components/account-nav";
import { requireSession } from "@/server/session";

export default async function AccountLayout({
  children,
}: LayoutProps<"/account">) {
  await requireSession();

  return (
    <div className="px-5 py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row">
        <AccountNav />
        <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
      </div>
    </div>
  );
}

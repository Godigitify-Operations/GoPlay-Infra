import { Suspense } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";
import { ErrorMessagesProvider } from "@/features/admin-shared/components/error-messages-provider";
import { AdminShell } from "@/features/admin-shell/components/admin-shell";
import { getErrorMessages } from "@/server/errors";
import { requireAdmin } from "@/server/session";

async function GuardedAdminContent({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  const errorMessages = getErrorMessages();

  return (
    <TooltipProvider>
      <ErrorMessagesProvider messages={errorMessages}>
        <div className="font-fustat">
          <AdminShell>{children}</AdminShell>
        </div>
      </ErrorMessagesProvider>
    </TooltipProvider>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <GuardedAdminContent>{children}</GuardedAdminContent>
    </Suspense>
  );
}

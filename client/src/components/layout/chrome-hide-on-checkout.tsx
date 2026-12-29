"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

function HideOnCheckoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  if (pathname === "/checkout" || pathname.startsWith("/checkout/")) {
    return null;
  }
  return <>{children}</>;
}

/** Suppresses global site chrome (navbar, CTA, big footer) on the distraction-free /checkout page. */
export function HideOnCheckout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<>{children}</>}>
      <HideOnCheckoutInner>{children}</HideOnCheckoutInner>
    </Suspense>
  );
}

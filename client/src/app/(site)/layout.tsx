import { Suspense } from "react";

import { UtmCapture } from "@/components/forms/utm-capture";
import { ScrollMotion } from "@/components/motion/scroll-motion";
import { WhatsAppButton } from "@/components/sections/site-content";
import { SiteFooter, CatalogueColumns } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSite } from "@/lib/api/public";

async function FloatingWhatsApp() {
  const site = await getSite().catch(() => null);
  return <WhatsAppButton number={site?.whatsapp} />;
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex flex-1 flex-col text-body">
        {children}
      </main>
      <SiteFooter
        catalogue={
          <Suspense fallback={null}>
            <CatalogueColumns />
          </Suspense>
        }
      />
      <Suspense fallback={null}>
        <FloatingWhatsApp />
      </Suspense>
      <UtmCapture />
      <Suspense fallback={null}>
        <ScrollMotion />
      </Suspense>
    </>
  );
}

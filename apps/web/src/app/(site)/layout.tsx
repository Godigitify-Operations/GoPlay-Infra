import { Suspense } from "react";

import { UtmCapture } from "@/components/forms/utm-capture";
import { SiteFooter, CatalogueColumns } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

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
      <UtmCapture />
    </>
  );
}

import { Logo } from "@/components/site/logo";
import { getSite } from "@/lib/public-api";

/** The logo from Admin > Settings. Wrap in <Suspense fallback={<Logo />}>. */
export async function SiteLogo({
  width,
  dark = false,
  preload,
}: {
  width?: number;
  dark?: boolean;
  preload?: boolean;
}) {
  const site = await getSite().catch(() => null);
  if (dark && site?.logo_dark) return <Logo media={site.logo_dark} width={width} />;
  return <Logo media={site?.logo} width={width} onDark={dark} preload={preload} />;
}

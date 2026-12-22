import { cacheLife } from "next/cache";
import Link from "next/link";

import { BrandStripe } from "@/components/layout/brand-stripe";
import { Suspense } from "react";

import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/layout/section";
import { SiteLogo } from "@/components/layout/site-logo";
import { getMenu, getSite } from "@/lib/api/public";
import { contactLinks, POLICIES, SITE } from "@/lib/site";

const SOCIAL_LABELS: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  x: "X",
};

/** Phone, email, WhatsApp, address and social links from Admin > Settings. */
async function FooterContact() {
  const site = await getSite().catch(() => null);
  const { phone, email, whatsapp } = contactLinks(site);
  const links = [phone, email, whatsapp && { ...whatsapp, text: `WhatsApp ${whatsapp.text}` }];
  return (
    <>
      <address className="space-y-1 text-sm text-white/70 not-italic">
        {links.some(Boolean) ? (
          links.map((l) =>
            l ? (
              <p key={l.href}>
                <a href={l.href} className="hover:text-white">
                  {l.text}
                </a>
              </p>
            ) : null,
          )
        ) : (
          <p>TODO(content): phone, email and WhatsApp in Admin, Settings</p>
        )}
        <p className="whitespace-pre-line">
          {site?.address ?? "TODO(content): office address in Admin, Settings"}
        </p>
      </address>
      {site?.social.length ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {site.social.map((s) => (
            <li key={s.platform}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="text-white/70 underline-offset-4 hover:text-white hover:underline"
              >
                {SOCIAL_LABELS[s.platform] ?? s.platform}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

const COMPANY = [
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/industries", label: "Industries" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
];

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-white">{title}</h2>
      <ul className="space-y-2 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-white/70 hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function CatalogueColumns() {
  const menu = await getMenu().catch(() => null);
  if (!menu) return null;
  return (
    <>
      <Column
        title="Products"
        links={[
          ...menu.product_groups.map((g) => ({ href: `/products#${g.value}`, label: g.label })),
          { href: "/products", label: `All ${menu.product_count} products` },
        ]}
      />
      <Column
        title="Services"
        links={[
          ...menu.service_groups.map((g) => ({ href: `/services#${g.value}`, label: g.label })),
          { href: "/services", label: `All ${menu.service_count} services` },
        ]}
      />
    </>
  );
}

/** Cached as a whole, so the copyright year is computed once per cache period. */
async function Copyright() {
  "use cache";
  cacheLife("days");
  return <p>© {new Date().getFullYear()} GoPlay Infra. All rights reserved.</p>;
}

export function SiteFooter({ catalogue }: { catalogue: React.ReactNode }) {
  return (
    <footer className="mt-auto bg-ink text-white">
      <BrandStripe animate />
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(4,1fr)]">
        <div className="space-y-4">
          <Suspense fallback={<Logo width={136} onDark />}>
            <SiteLogo width={136} dark />
          </Suspense>
          <p className="max-w-xs text-sm text-white/70">{SITE.tagline}</p>
          <Suspense fallback={null}>
            <FooterContact />
          </Suspense>
        </div>
        {catalogue}
        <Column title="Company" links={COMPANY} />
        <Column title="Policies" links={[...POLICIES]} />
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:justify-between">
          <Copyright />
          <p>Designed by Godigitify</p>
        </Container>
      </div>
    </footer>
  );
}

export { CatalogueColumns };

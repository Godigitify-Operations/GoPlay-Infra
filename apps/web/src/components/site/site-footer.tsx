import { cacheLife } from "next/cache";
import Link from "next/link";

import { BrandStripe } from "@/components/site/brand-stripe";
import { Logo } from "@/components/site/logo";
import { Container } from "@/components/site/section";
import { getMenu } from "@/lib/public-api";
import { POLICIES, SITE } from "@/lib/site";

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
      <BrandStripe />
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(4,1fr)]">
        <div className="space-y-4">
          <Logo width={136} onDark />
          <p className="max-w-xs text-sm text-white/70">{SITE.tagline}</p>
          <address className="space-y-1 text-sm text-white/70 not-italic">
            <p>
              {SITE.phoneHref ? <a href={SITE.phoneHref}>{SITE.phone}</a> : SITE.phone} ·{" "}
              {SITE.emailHref ? <a href={SITE.emailHref}>{SITE.email}</a> : SITE.email}
            </p>
            <p>{SITE.address}</p>
          </address>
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

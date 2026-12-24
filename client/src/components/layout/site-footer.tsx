import Link from "next/link";

import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { shellCopy } from "@/content/en/public-shell";

type FooterLink = { label: string; href: string };

type SiteFooterProps = {
  products: FooterLink[];
  services: FooterLink[];
  phone: string;
  email: string;
};

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-semibold text-primary-foreground">{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="block py-1 hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter({ products, services, phone, email }: SiteFooterProps) {
  return (
    <footer className="bg-brand-navy px-5 py-12 text-brand-navy-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-2">
            <p className="text-xl font-bold text-primary-foreground">{site.name}</p>
            <p>{shellCopy.footerLine}</p>
          </div>
          <FooterColumn title={shellCopy.services} links={services} />
          <FooterColumn title={shellCopy.products} links={products} />
          <FooterColumn
            title={shellCopy.company}
            links={[
              { label: shellCopy.about, href: routes.public.about },
              { label: shellCopy.projects, href: routes.public.projects },
              { label: shellCopy.industries, href: routes.public.industries },
              { label: shellCopy.shop, href: routes.public.shop },
              { label: shellCopy.faq, href: routes.public.faq },
            ]}
          />
          <div className="flex flex-col gap-2">
            <h2 className="font-semibold text-primary-foreground">{shellCopy.contact}</h2>
            <a href={`tel:${phone.replaceAll(" ", "")}`} className="hover:underline">{phone}</a>
            <a href={`mailto:${email}`} className="break-words hover:underline">{email}</a>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-brand-navy-foreground/30 pt-6 text-sm">
          <span className="mr-auto">{site.name}</span>
          <Link href={routes.public.privacy} className="hover:underline">{shellCopy.privacy}</Link>
          <Link href={routes.public.terms} className="hover:underline">{shellCopy.terms}</Link>
          <Link href={routes.public.shippingReturns} className="hover:underline">{shellCopy.shippingReturns}</Link>
        </div>
      </div>
    </footer>
  );
}

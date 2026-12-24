import Link from "next/link";

import { routes } from "@/config/routes";
import { accountCopy } from "@/content/en/account";

const links = [
  { label: accountCopy.nav.orders, href: routes.public.account },
  { label: accountCopy.nav.addresses, href: routes.public.addresses },
  { label: accountCopy.nav.profile, href: routes.public.profile },
];

export function AccountNav() {
  return (
    <nav aria-label={accountCopy.navLabel} className="flex flex-wrap gap-2 md:w-56 md:shrink-0 md:flex-col">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="flex min-h-11 items-center rounded-lg px-4 font-semibold hover:bg-accent hover:text-accent-foreground"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

import Link from "next/link";
import { LuMail, LuPhone, LuUser } from "react-icons/lu";

import { routes } from "@/config/routes";
import { shellCopy } from "@/content/en/public-shell";

type TopBarProps = { phone: string; email: string; siteVisit: string };

export function TopBar({ phone, email, siteVisit }: TopBarProps) {
  return (
    <div className="hidden bg-brand-navy px-5 text-sm text-brand-navy-foreground lg:block">
      <div className="mx-auto flex h-9 max-w-6xl items-center justify-between">
        <div className="flex gap-6">
          <a href={`tel:${phone.replaceAll(" ", "")}`} className="flex items-center gap-2 hover:underline">
            <LuPhone aria-hidden /> {phone}
          </a>
          <a href={`mailto:${email}`} className="flex items-center gap-2 hover:underline">
            <LuMail aria-hidden /> {email}
          </a>
        </div>
        <div className="flex gap-6">
          <span>{siteVisit}</span>
          <Link href={`${routes.public.shop}#bulk`} className="hover:underline">
            {shellCopy.bulkOrders}
          </Link>
          <Link href={routes.public.account} className="hover:underline">
            {shellCopy.trackOrder}
          </Link>
          <Link href={routes.public.login} className="flex items-center gap-2 font-semibold hover:underline">
            <LuUser aria-hidden /> {shellCopy.login}
          </Link>
        </div>
      </div>
    </div>
  );
}

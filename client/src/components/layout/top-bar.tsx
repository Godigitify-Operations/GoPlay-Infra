import Link from "next/link";
import { LuMail, LuPhone, LuTruck, LuUser } from "react-icons/lu";

import { routes } from "@/config/routes";
import { shellCopy } from "@/content/en/public-shell";

type TopBarProps = { phone: string; email: string; siteVisit: string };

export function TopBar({ phone, email, siteVisit }: TopBarProps) {
  return (
    <div className="hidden bg-[#0B0F19] px-6 text-xs text-[#94A3B8] lg:block">
      <div className="mx-auto flex h-9 max-w-[1280px] items-center justify-between">
        <div className="flex items-center gap-5">
          <a
            href={`tel:${phone.replaceAll(" ", "")}`}
            className="flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <LuPhone aria-hidden className="size-3.5 stroke-[1.6]" />
            <span>{phone}</span>
          </a>
          <a
            href={`mailto:${email}`}
            className="flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <LuMail aria-hidden className="size-3.5 stroke-[1.6]" />
            <span>{email}</span>
          </a>
        </div>
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-1.5 border-r border-white/15 pr-5">
            <LuTruck aria-hidden className="size-3.5 stroke-[1.6]" />
            <span>{siteVisit}</span>
          </span>
          <Link
            href={`${routes.public.shop}#bulk`}
            className="transition-colors hover:text-white"
          >
            {shellCopy.bulkOrders}
          </Link>
          <Link
            href={routes.public.account}
            className="transition-colors hover:text-white"
          >
            {shellCopy.trackOrder}
          </Link>
          <Link
            href={routes.public.login}
            className="flex items-center gap-1.5 font-medium text-white transition-opacity hover:opacity-85"
          >
            <LuUser aria-hidden className="size-3.5 stroke-[1.7]" />
            <span>{shellCopy.login}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

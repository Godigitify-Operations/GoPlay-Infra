"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import {
  LuChevronLeft,
  LuHouse,
  LuLogOut,
  LuMapPin,
  LuPhoneCall,
  LuShoppingBag,
  LuUser,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

import {
  getInitials,
  logoutAccountSession,
  useAccountAuth,
  useAccountProfile,
} from "../account-store";

const NAV_ITEMS = [
  { href: routes.public.account, label: "Overview", Icon: LuHouse, exact: true },
  {
    href: routes.public.accountOrders,
    label: "My orders",
    Icon: LuShoppingBag,
    exact: false,
  },
  {
    href: routes.public.addresses,
    label: "Addresses",
    Icon: LuMapPin,
    exact: true,
  },
  {
    href: routes.public.profile,
    label: "Profile and security",
    Icon: LuUser,
    exact: true,
  },
] as const;

function getBreadcrumbLabel(pathname: string): string | null {
  if (pathname === routes.public.account) return null;
  if (pathname === routes.public.accountOrders) return "My orders";
  if (pathname.endsWith("/return")) return "Return or replace";
  if (pathname.startsWith(`${routes.public.accountOrders}/`)) {
    return "Order details";
  }
  if (pathname === routes.public.addresses) return "Addresses";
  if (pathname === routes.public.profile) return "Profile and security";
  return null;
}

export function AccountShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1360px] px-4 py-20 text-center text-[14px] text-[#64748B]">
          Checking your account…
        </div>
      }
    >
      <AccountShellInner>{children}</AccountShellInner>
    </Suspense>
  );
}

function AccountShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || routes.public.account;
  const router = useRouter();
  const { hydrated, isLoggedIn } = useAccountAuth();
  const profile = useAccountProfile();

  // Auth guard: redirect guests to /checkout/login?next=<this page>.
  useEffect(() => {
    if (!hydrated) return;
    if (!isLoggedIn) {
      router.replace(
        `${routes.public.checkoutLogin}?next=${encodeURIComponent(pathname)}`,
      );
    }
  }, [hydrated, isLoggedIn, pathname, router]);

  function handleLogout() {
    logoutAccountSession();
    router.push(routes.home);
  }

  if (!hydrated || !isLoggedIn) {
    return (
      <div className="mx-auto max-w-[1360px] px-4 py-20 text-center text-[14px] text-[#64748B]">
        Checking your account…
      </div>
    );
  }

  const isHome = pathname === routes.public.account;
  const crumb = getBreadcrumbLabel(pathname);
  const initials = getInitials(profile.fullName);

  return (
    <div className="bg-white pb-16 lg:pb-24">
      {/* Mobile back bar on every sub-page */}
      {!isHome && (
        <div className="border-b border-[#EDF1F5] bg-white lg:hidden">
          <Link
            href={routes.public.account}
            className="flex h-[48px] items-center gap-1.5 px-4 text-[14px] font-extrabold text-goplay-ink"
          >
            <LuChevronLeft aria-hidden className="size-4.5" />
            <span>My account</span>
          </Link>
        </div>
      )}

      <div className="mx-auto max-w-[1360px] px-4 pt-5 lg:px-10 lg:pt-6">
        {/* Desktop breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 hidden items-center gap-2 text-[12.5px] font-medium text-[#64748B] lg:flex"
        >
          <Link href={routes.home} className="hover:text-goplay-ink">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          {crumb ? (
            <>
              <Link
                href={routes.public.account}
                className="hover:text-goplay-ink"
              >
                My account
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-bold text-goplay-ink">{crumb}</span>
            </>
          ) : (
            <span className="font-bold text-goplay-ink">My account</span>
          )}
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
          {/* Desktop sticky sidebar */}
          <aside className="hidden lg:block">
            <nav
              aria-label="My account"
              className="sticky top-[110px] rounded-[22px] border border-[#E6ECF2] bg-white p-4"
            >
              {/* User header */}
              <div className="flex items-center gap-3 border-b border-[#EDF1F5] px-1.5 pb-4">
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-goplay-ink text-[14px] font-extrabold text-goplay-yellow"
                >
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[14.5px] font-extrabold text-goplay-ink">
                    {profile.fullName}
                  </p>
                  <p className="truncate text-[12px] text-[#64748B]">
                    {profile.email}
                  </p>
                </div>
              </div>

              {/* Primary links */}
              <ul className="mt-3 flex flex-col gap-1">
                {NAV_ITEMS.map(({ href, label, Icon, exact }) => {
                  const active = exact
                    ? pathname === href
                    : pathname === href || pathname.startsWith(`${href}/`);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-[44px] items-center gap-3 rounded-[12px] px-3 text-[14px] font-bold transition-colors duration-200",
                          active
                            ? "bg-[#EEF4FF] text-goplay-blue"
                            : "text-goplay-ink hover:bg-goplay-paper",
                        )}
                      >
                        <Icon
                          aria-hidden
                          className={cn(
                            "size-4.5 shrink-0",
                            active ? "text-goplay-blue" : "text-[#64748B]",
                          )}
                        />
                        <span>{label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="my-3 h-px bg-[#EDF1F5]" />

              <Link
                href={routes.public.contact}
                className="flex h-[42px] items-center gap-3 rounded-[12px] px-3 text-[14px] font-bold text-goplay-ink transition-colors duration-200 hover:bg-goplay-paper"
              >
                <LuPhoneCall
                  aria-hidden
                  className="size-4.5 shrink-0 text-[#64748B]"
                />
                <span>Help and support</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-0.5 flex h-[42px] w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 text-[14px] font-bold text-goplay-red transition-colors duration-200 hover:bg-[#FDECEC]"
              >
                <LuLogOut aria-hidden className="size-4.5 shrink-0" />
                <span>Log out</span>
              </button>
            </nav>
          </aside>

          {/* Main page content */}
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}

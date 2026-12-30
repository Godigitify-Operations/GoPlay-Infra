"use client";

import { Popover } from "@base-ui/react/popover";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  LuChevronRight,
  LuLogOut,
  LuMapPin,
  LuPackage,
  LuPhoneCall,
  LuUser,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { navbarAccountCopy } from "@/content/navbar";
import {
  logoutFromNavbar,
  useAccountMenuSession,
} from "@/hooks/use-account-menu";
import { formatInr } from "@/lib/shop-storage";
import { cn } from "@/lib/utils";

import type { NavbarUserSession } from "./types";

type AccountMenuProps = {
  session?: NavbarUserSession;
  onRefreshSession?: () => void;
  onLogout?: () => void;
  className?: string;
};

function getInitialsFromSession(session: NonNullable<NavbarUserSession>): string {
  if (session.initials) return session.initials;
  const trimmed = session.firstName.trim();
  return trimmed.slice(0, 2).toUpperCase() || "GP";
}

function AccountMenuInner({
  session: propSession = null,
  onRefreshSession,
  onLogout,
  className,
}: AccountMenuProps) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const session = useAccountMenuSession(propSession);

  const nextParam = encodeURIComponent(pathname);
  const loginHref = `${routes.public.login}?next=${nextParam}`;
  const registerHref = `${routes.public.register}?next=${nextParam}`;
  const loginToOrdersHref = `${routes.public.login}?next=${encodeURIComponent(routes.public.accountOrders)}`;
  const loginToAddressesHref = `${routes.public.login}?next=${encodeURIComponent(routes.public.addresses)}`;

  // Refresh session state when tab regains focus (logged in on another tab).
  useEffect(() => {
    if (!onRefreshSession) return;
    const onFocus = () => onRefreshSession();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [onRefreshSession]);

  function handleLogout() {
    setOpen(false);
    if (onLogout) {
      onLogout();
    } else {
      logoutFromNavbar();
    }
    if (pathname === routes.public.account || pathname.startsWith(`${routes.public.account}/`)) {
      router.push(routes.home);
    }
  }

  const initials = session ? getInitialsFromSession(session) : "";
  const inProgressCount = session?.inProgressCount ?? 0;

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={session ? `Account menu, ${session.firstName}` : "Account"}
        className={cn(
          "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#142438] transition-colors hover:bg-[#F2F5F9] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0033B8] data-[popup-open]:bg-[#EEF1F5]",
          className,
        )}
      >
        {session ? (
          <span
            aria-hidden="true"
            className="flex size-[34px] items-center justify-center rounded-full bg-[#142438] text-[12px] font-extrabold text-[#FFCC0D]"
          >
            {initials}
          </span>
        ) : (
          <LuUser aria-hidden className="size-[19px] stroke-[1.8]" />
        )}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="end"
          sideOffset={10}
          className="z-[70]"
        >
          <Popover.Popup
            data-lenis-prevent
            className={cn(
              "nav3-panel-in rounded-[20px] bg-white p-5 text-[#142438] shadow-[0_0_0_1px_#E3E9EF,0_40px_80px_-30px_rgba(20,36,56,0.45)] outline-none",
              session ? "w-[340px]" : "w-[320px]",
            )}
          >
            {session ? (
              <div>
                {/* Header: initials circle + Hi, firstName + email */}
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#142438] text-[13px] font-extrabold text-[#FFCC0D]"
                  >
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[16px] font-bold tracking-[-0.02em] text-[#142438]">
                      Hi, {session.firstName}
                    </p>
                    {session.email && (
                      <p className="truncate text-[12.5px] text-[#4A5B73]">
                        {session.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* LATEST ORDER card (only if the user has an order) */}
                {session.latestOrder && (
                  <div className="mt-4 rounded-[14px] border border-[#E6ECF2] bg-[#F8FAFC] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10.5px] font-extrabold tracking-[0.1em] text-[#8A96A5] uppercase">
                        {navbarAccountCopy.latestOrderHeading}
                      </span>
                      <Link
                        href={routes.public.accountOrderDetail(
                          session.latestOrder.id,
                        )}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-0.5 text-[12px] font-bold text-[#0033B8] hover:underline"
                      >
                        <span>{navbarAccountCopy.trackLink}</span>
                        <LuChevronRight aria-hidden className="size-3.5" />
                      </Link>
                    </div>
                    <p className="mt-1.5 text-[13.5px] font-extrabold text-[#142438] tabular-nums">
                      {session.latestOrder.id} ·{" "}
                      {formatInr(session.latestOrder.total)}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11.5px] font-bold text-[#0033B8]">
                      <span
                        aria-hidden="true"
                        className="size-1.5 rounded-full bg-[#0033B8]"
                      />
                      {session.latestOrder.statusLabel}
                    </span>
                  </div>
                )}

                <ul className="mt-3.5 flex flex-col gap-0.5 border-t border-[#EDF1F5] pt-3">
                  <li>
                    <Link
                      href={routes.public.accountOrders}
                      onClick={() => setOpen(false)}
                      className="flex h-10 items-center justify-between gap-2 rounded-[10px] px-2.5 text-[14px] font-medium text-[#142438] transition-colors hover:bg-[#F4F6F9]"
                    >
                      <span className="flex items-center gap-3">
                        <LuPackage aria-hidden className="size-4 text-[#4A5B73]" />
                        <span>{navbarAccountCopy.myOrders}</span>
                      </span>
                      {inProgressCount > 0 && (
                        <span className="rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[11px] font-bold text-[#0033B8] tabular-nums">
                          {inProgressCount} in progress
                        </span>
                      )}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={routes.public.addresses}
                      onClick={() => setOpen(false)}
                      className="flex h-10 items-center gap-3 rounded-[10px] px-2.5 text-[14px] font-medium text-[#142438] transition-colors hover:bg-[#F4F6F9]"
                    >
                      <LuMapPin aria-hidden className="size-4 text-[#4A5B73]" />
                      <span>{navbarAccountCopy.savedAddresses}</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={routes.public.profile}
                      onClick={() => setOpen(false)}
                      className="flex h-10 items-center gap-3 rounded-[10px] px-2.5 text-[14px] font-medium text-[#142438] transition-colors hover:bg-[#F4F6F9]"
                    >
                      <LuUser aria-hidden className="size-4 text-[#4A5B73]" />
                      <span>{navbarAccountCopy.profileSecurity}</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/help"
                      onClick={() => setOpen(false)}
                      className="flex h-10 items-center gap-3 rounded-[10px] px-2.5 text-[14px] font-medium text-[#142438] transition-colors hover:bg-[#F4F6F9]"
                    >
                      <LuPhoneCall aria-hidden className="size-4 text-[#4A5B73]" />
                      <span>{navbarAccountCopy.helpSupport}</span>
                    </Link>
                  </li>
                  <li className="mt-1 border-t border-[#EDF1F5] pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-[10px] px-2.5 text-left text-[14px] font-medium text-[#E6222E] transition-colors hover:bg-[#FEF2F2]"
                    >
                      <LuLogOut aria-hidden className="size-4" />
                      <span>{navbarAccountCopy.logout}</span>
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div>
                <p className="text-[19px] font-bold tracking-[-0.02em] text-[#142438]">
                  {navbarAccountCopy.welcomeTitle}
                </p>
                <p className="mt-1.5 text-[13.5px] leading-[1.5] text-[#4A5B73]">
                  {navbarAccountCopy.loggedOutLine}
                </p>

                <Link
                  href={loginHref}
                  onClick={() => setOpen(false)}
                  className="mt-4 flex h-11 w-full items-center justify-center rounded-[12px] bg-[#0033B8] text-[14.5px] font-bold text-white transition-colors hover:bg-[#002892] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0033B8] focus-visible:ring-offset-2"
                >
                  {navbarAccountCopy.loginCta}
                </Link>

                <p className="mt-3 text-center text-[13px] text-[#4A5B73]">
                  {navbarAccountCopy.newHere}{" "}
                  <Link
                    href={registerHref}
                    onClick={() => setOpen(false)}
                    className="font-bold text-[#0033B8] hover:underline"
                  >
                    {navbarAccountCopy.createAccount}
                  </Link>
                </p>

                <ul className="mt-4 flex flex-col gap-0.5 border-t border-[#EDF1F5] pt-3">
                  <li>
                    <Link
                      href={loginToOrdersHref}
                      onClick={() => setOpen(false)}
                      className="flex h-10 items-center justify-between gap-2 rounded-[10px] px-2 text-[14px] font-medium text-[#142438] transition-colors hover:bg-[#F4F6F9]"
                    >
                      <span className="flex items-center gap-3">
                        <LuPackage aria-hidden className="size-4 text-[#4A5B73]" />
                        <span>{navbarAccountCopy.myOrders}</span>
                      </span>
                      <span className="text-[11px] font-medium text-[#8A96A5]">
                        {navbarAccountCopy.asksToLogIn}
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={loginToAddressesHref}
                      onClick={() => setOpen(false)}
                      className="flex h-10 items-center justify-between gap-2 rounded-[10px] px-2 text-[14px] font-medium text-[#142438] transition-colors hover:bg-[#F4F6F9]"
                    >
                      <span className="flex items-center gap-3">
                        <LuMapPin aria-hidden className="size-4 text-[#4A5B73]" />
                        <span>{navbarAccountCopy.savedAddresses}</span>
                      </span>
                      <span className="text-[11px] font-medium text-[#8A96A5]">
                        {navbarAccountCopy.asksToLogIn}
                      </span>
                    </Link>
                  </li>
                </ul>
              </div>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function AccountMenu(props: AccountMenuProps) {
  return (
    <Suspense
      fallback={
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[#142438]",
            props.className,
          )}
        >
          <LuUser className="size-[19px] stroke-[1.8]" />
        </span>
      }
    >
      <AccountMenuInner {...props} />
    </Suspense>
  );
}

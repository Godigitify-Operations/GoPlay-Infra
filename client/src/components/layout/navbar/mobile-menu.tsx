"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import {
  LuArrowRight,
  LuBuilding2,
  LuChevronRight,
  LuFlag,
  LuInfo,
  LuLayoutGrid,
  LuLogOut,
  LuMapPin,
  LuMinus,
  LuPackage,
  LuPhone,
  LuPlus,
  LuShoppingBag,
  LuUser,
  LuX,
} from "react-icons/lu";

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { routes } from "@/config/routes";
import { site, siteContact } from "@/config/site";
import {
  mobileServiceGroups,
  navbarAccountCopy,
  navbarConfig,
} from "@/content/navbar";
import {
  logoutFromNavbar,
  useAccountMenuSession,
} from "@/hooks/use-account-menu";
import type { IndustryNavItem } from "@/lib/api/industries";
import type { ProjectNavPayload } from "@/lib/api/projects";
import { cn } from "@/lib/utils";

import type { NavbarUserSession } from "./types";

type MobileMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session?: NavbarUserSession;
  phone: string;
  industriesNav?: readonly IndustryNavItem[];
  projectsNav?: ProjectNavPayload;
  onLogout?: () => void;
};

type MenuRowItem = {
  id: string;
  label: string;
  href: string;
  bg: string;
  fg: string;
  icon: React.ReactNode;
  isNew?: boolean;
};

export function MobileMenu(props: MobileMenuProps) {
  return (
    <Suspense fallback={null}>
      <MobileMenuInner {...props} />
    </Suspense>
  );
}

function MobileMenuInner({
  open,
  onOpenChange,
  session: propSession = null,
  phone,
  industriesNav = [],
  projectsNav,
  onLogout,
}: MobileMenuProps) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [openGroup, setOpenGroup] = useState<
    "products" | "projects" | "industries" | null
  >(null);
  const expanded = openGroup === "products";
  const projectsExpanded = openGroup === "projects";
  const industriesExpanded = openGroup === "industries";

  const session = useAccountMenuSession(propSession);
  const initials = session
    ? (session.initials || session.firstName.slice(0, 2).toUpperCase() || "GP")
    : "";

  const loginHref = `${routes.public.login}?next=${encodeURIComponent(pathname)}`;

  function handleLogout() {
    onOpenChange(false);
    if (onLogout) {
      onLogout();
    } else {
      logoutFromNavbar();
    }
    if (pathname === routes.public.account || pathname.startsWith(`${routes.public.account}/`)) {
      router.push(routes.home);
    }
  }

  const telHref = `tel:${(phone || siteContact.phone).replace(/\s+/g, "")}`;
  const waDigits = siteContact.whatsapp.replace(/\D/g, "");
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    "Hi GoPlay, I want a quote for a sports ground.",
  )}`;
  const officeHours = siteContact.office?.hours;

  const close = () => onOpenChange(false);

  const rows: MenuRowItem[] = [
    {
      id: "about",
      label: "About",
      href: routes.public.about,
      bg: "#EEF3FD",
      fg: "#0033B8",
      icon: <LuInfo aria-hidden className="size-[18px]" />,
    },
    {
      id: "projects",
      label: "Projects",
      href: routes.public.projects,
      bg: "#FFF1E6",
      fg: "#C2410C",
      icon: <LuFlag aria-hidden className="size-[18px]" />,
    },
    {
      id: "industries",
      label: "Industries",
      href: routes.public.industries,
      bg: "#F1F5F9",
      fg: "#334155",
      icon: <LuBuilding2 aria-hidden className="size-[18px]" />,
    },
    {
      id: "shop",
      label: "Shop",
      href: routes.public.shop,
      bg: "#E8F5E3",
      fg: "#1B9800",
      icon: <LuShoppingBag aria-hidden className="size-[18px]" />,
      isNew: navbarConfig.shopIsNew,
    },
    {
      id: "contact",
      label: "Contact",
      href: routes.public.contact,
      bg: "#EEF3FD",
      fg: "#0033B8",
      icon: <LuPhone aria-hidden className="size-[18px]" />,
    },
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        data-lenis-prevent
        className="w-[min(92vw,390px)] max-w-none gap-0 border-l border-[#E3E9EF] bg-white p-0 text-[#142438] duration-350"
      >
        <SheetTitle className="sr-only">Main menu</SheetTitle>

        {/* Header */}
        <div className="flex h-[62px] items-center justify-between border-b border-[#EDF1F5] px-4">
          <Link href={routes.home} onClick={close} className="shrink-0">
            <Image
              src="/images/logo.png"
              alt={site.name}
              width={120}
              height={86}
              className="h-10 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-[#142438] hover:bg-[#F2F5F9]"
          >
            <LuX aria-hidden className="size-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {/* Blue account card */}
          <div className="rounded-[18px] bg-[#0033B8] p-4 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {session ? (
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FFCC0D] text-[13px] font-extrabold text-[#142438]"
                  >
                    {initials}
                  </span>
                ) : (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15">
                    <LuUser aria-hidden className="size-5 text-white" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[16px] font-bold">
                    {session
                      ? `Hi, ${session.firstName}`
                      : navbarAccountCopy.welcomeTitle}
                  </p>
                  <p className="truncate text-[12px] text-white/80">
                    {session
                      ? session.email || ""
                      : navbarAccountCopy.mobileLoggedOutLine}
                  </p>
                </div>
              </div>
              {session ? (
                <Link
                  href={routes.public.account}
                  onClick={close}
                  className="inline-flex h-9 shrink-0 items-center rounded-full bg-white px-4 text-[13px] font-bold text-[#0033B8]"
                >
                  {navbarAccountCopy.myAccountCta}
                </Link>
              ) : (
                <Link
                  href={loginHref}
                  onClick={close}
                  className="inline-flex h-9 shrink-0 items-center rounded-full bg-white px-4 text-[13px] font-bold text-[#0033B8]"
                >
                  {navbarAccountCopy.loginCta}
                </Link>
              )}
            </div>
          </div>

          {/* Logged-in quick tiles */}
          {session && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              <Link
                href={routes.public.accountOrders}
                onClick={close}
                className="flex flex-col items-center gap-1 rounded-[14px] border border-[#E6ECF2] bg-white px-2 py-3 text-center text-[12px] font-bold text-[#142438] hover:bg-[#F8FAFC]"
              >
                <LuPackage aria-hidden className="size-4.5 text-[#0033B8]" />
                <span>{navbarAccountCopy.myOrders}</span>
              </Link>
              <Link
                href={routes.public.addresses}
                onClick={close}
                className="flex flex-col items-center gap-1 rounded-[14px] border border-[#E6ECF2] bg-white px-2 py-3 text-center text-[12px] font-bold text-[#142438] hover:bg-[#F8FAFC]"
              >
                <LuMapPin aria-hidden className="size-4.5 text-[#0033B8]" />
                <span>{navbarAccountCopy.addressesShort}</span>
              </Link>
              <Link
                href={routes.public.profile}
                onClick={close}
                className="flex flex-col items-center gap-1 rounded-[14px] border border-[#E6ECF2] bg-white px-2 py-3 text-center text-[12px] font-bold text-[#142438] hover:bg-[#F8FAFC]"
              >
                <LuUser aria-hidden className="size-4.5 text-[#0033B8]" />
                <span>{navbarAccountCopy.profile}</span>
              </Link>
            </div>
          )}

          {/* Nav rows */}
          <ul className="mt-4 flex flex-col gap-1">
            {/* About */}
            <li>
              <Link
                href={rows[0].href}
                onClick={close}
                className="flex min-h-[54px] items-center justify-between gap-3 rounded-[14px] px-2 transition-colors hover:bg-[#F4F6F9]"
              >
                <span className="flex items-center gap-3">
                  <span
                    className="flex size-[38px] items-center justify-center rounded-[11px]"
                    style={{ backgroundColor: rows[0].bg, color: rows[0].fg }}
                  >
                    {rows[0].icon}
                  </span>
                  <span className="text-[15.5px] font-semibold">
                    {rows[0].label}
                  </span>
                </span>
                <LuChevronRight
                  aria-hidden
                  className="size-4 text-[#8A96A5]"
                />
              </Link>
            </li>

            {/* Products & Services accordion */}
            <li>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() =>
                  setOpenGroup((cur) => (cur === "products" ? null : "products"))
                }
                className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] px-2 text-left transition-colors hover:bg-[#F4F6F9]"
              >
                <span className="flex items-center gap-3">
                  <span className="flex size-[38px] items-center justify-center rounded-[11px] bg-[#EEF3FD] text-[#0033B8]">
                    <LuLayoutGrid aria-hidden className="size-[18px]" />
                  </span>
                  <span className="text-[15.5px] font-semibold">
                    Products &amp; Services
                  </span>
                </span>
                <span className="flex size-8 items-center justify-center text-[#4A5B73]">
                  {expanded ? (
                    <LuMinus aria-hidden className="size-4" />
                  ) : (
                    <LuPlus aria-hidden className="size-4" />
                  )}
                </span>
              </button>

              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-300 ease-out",
                  expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                )}
              >
                <div className="overflow-hidden">
                  <div className="mt-1 ml-[50px] flex flex-col gap-1 pb-2">
                    {mobileServiceGroups.map((group) => (
                      <Link
                        key={group.label}
                        href={group.href}
                        onClick={close}
                        className="flex min-h-[44px] items-center justify-between rounded-[12px] bg-[#F6F8FA] px-3 text-[13.5px] font-medium text-[#142438]"
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="size-2 shrink-0 rounded-full"
                            style={{ backgroundColor: group.dot }}
                          />
                          <span>{group.label}</span>
                        </span>
                        <LuChevronRight
                          aria-hidden
                          className="size-3.5 text-[#8A96A5]"
                        />
                      </Link>
                    ))}

                    <Link
                      href={routes.public.products}
                      onClick={close}
                      className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] bg-[#EEF3FD] px-3 text-[13.5px] font-bold text-[#0033B8]"
                    >
                      <span>All products and services</span>
                      <LuArrowRight aria-hidden className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </li>

            {/* Remaining rows */}
            {rows.slice(1).map((row) => {
              if (
                row.id === "projects" &&
                projectsNav &&
                projectsNav.items.length > 0
              ) {
                return (
                  <li key={row.id}>
                    <button
                      type="button"
                      aria-expanded={projectsExpanded}
                      onClick={() =>
                        setOpenGroup((cur) =>
                          cur === "projects" ? null : "projects",
                        )
                      }
                      className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] px-2 text-left transition-colors hover:bg-[#F4F6F9]"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="flex size-[38px] items-center justify-center rounded-[11px]"
                          style={{ backgroundColor: row.bg, color: row.fg }}
                        >
                          {row.icon}
                        </span>
                        <span className="text-[15.5px] font-semibold">
                          {row.label}
                        </span>
                      </span>
                      <span className="flex size-8 items-center justify-center text-[#4A5B73]">
                        {projectsExpanded ? (
                          <LuMinus aria-hidden className="size-4" />
                        ) : (
                          <LuPlus aria-hidden className="size-4" />
                        )}
                      </span>
                    </button>

                    <div
                      className={cn(
                        "grid transition-[grid-template-rows] duration-300 ease-out",
                        projectsExpanded
                          ? "grid-rows-[1fr]"
                          : "grid-rows-[0fr]",
                      )}
                    >
                      <div className="overflow-hidden">
                        <div className="mt-1 ml-[50px] flex flex-col gap-1 pb-2">
                          {projectsNav.items.slice(0, 5).map((proj) => (
                            <Link
                              key={proj.slug}
                              href={routes.public.project(proj.slug)}
                              onClick={close}
                              className="flex min-h-[44px] items-center justify-between gap-2 rounded-[12px] bg-[#F6F8FA] px-3 text-[13.5px] font-medium text-[#142438]"
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="size-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: proj.industry.color }}
                                />
                                <span className="truncate">{proj.name}</span>
                              </span>
                              <span className="shrink-0 text-[12px] text-[#64748B]">
                                {proj.city}
                              </span>
                            </Link>
                          ))}

                          <Link
                            href={routes.public.projects}
                            onClick={close}
                            className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] bg-[#EEF3FD] px-3 text-[13.5px] font-bold text-[#0033B8]"
                          >
                            <span>All projects</span>
                            <LuArrowRight aria-hidden className="size-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              }

              if (row.id === "industries" && industriesNav.length > 0) {
                return (
                  <li key={row.id}>
                    <button
                      type="button"
                      aria-expanded={industriesExpanded}
                      onClick={() =>
                        setOpenGroup((cur) =>
                          cur === "industries" ? null : "industries",
                        )
                      }
                      className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] px-2 text-left transition-colors hover:bg-[#F4F6F9]"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className="flex size-[38px] items-center justify-center rounded-[11px]"
                          style={{ backgroundColor: row.bg, color: row.fg }}
                        >
                          {row.icon}
                        </span>
                        <span className="text-[15.5px] font-semibold">
                          {row.label}
                        </span>
                      </span>
                      <span className="flex size-8 items-center justify-center text-[#4A5B73]">
                        {industriesExpanded ? (
                          <LuMinus aria-hidden className="size-4" />
                        ) : (
                          <LuPlus aria-hidden className="size-4" />
                        )}
                      </span>
                    </button>

                    <div
                      className={cn(
                        "grid transition-[grid-template-rows] duration-300 ease-out",
                        industriesExpanded
                          ? "grid-rows-[1fr]"
                          : "grid-rows-[0fr]",
                      )}
                    >
                      <div className="overflow-hidden">
                        <div className="mt-1 ml-[50px] flex flex-col gap-1 pb-2">
                          {industriesNav.map((ind) => (
                            <Link
                              key={ind.slug}
                              href={routes.public.industry(ind.slug)}
                              onClick={close}
                              className="flex min-h-[44px] items-center justify-between rounded-[12px] bg-[#F6F8FA] px-3 text-[13.5px] font-medium text-[#142438]"
                            >
                              <span className="flex items-center gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className="size-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: ind.color }}
                                />
                                <span>{ind.name}</span>
                              </span>
                              <LuChevronRight
                                aria-hidden
                                className="size-3.5 text-[#8A96A5]"
                              />
                            </Link>
                          ))}

                          <Link
                            href={routes.public.industries}
                            onClick={close}
                            className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 rounded-[12px] bg-[#EEF3FD] px-3 text-[13.5px] font-bold text-[#0033B8]"
                          >
                            <span>All industries</span>
                            <LuArrowRight aria-hidden className="size-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              }

              return (
                <li key={row.id}>
                  <Link
                    href={row.href}
                    onClick={close}
                    className="flex min-h-[54px] items-center justify-between gap-3 rounded-[14px] px-2 transition-colors hover:bg-[#F4F6F9]"
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="flex size-[38px] items-center justify-center rounded-[11px]"
                        style={{ backgroundColor: row.bg, color: row.fg }}
                      >
                        {row.icon}
                      </span>
                      <span className="flex items-center gap-2 text-[15.5px] font-semibold">
                        <span>{row.label}</span>
                        {row.isNew && (
                          <span className="rounded-[6px] bg-[#FFCC0D] px-1.5 py-0.5 text-[10px] leading-none font-extrabold text-[#142438] uppercase">
                            NEW
                          </span>
                        )}
                      </span>
                    </span>
                    <LuChevronRight
                      aria-hidden
                      className="size-4 text-[#8A96A5]"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Logged-in red Log out row under menu links */}
          {session && (
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 flex min-h-[48px] w-full cursor-pointer items-center gap-3 rounded-[14px] px-3 text-left text-[15px] font-semibold text-[#E6222E] transition-colors hover:bg-[#FEF2F2]"
            >
              <LuLogOut aria-hidden className="size-[18px]" />
              <span>{navbarAccountCopy.logout}</span>
            </button>
          )}
        </div>

        {/* Sticky footer actions */}
        <div className="border-t border-[#EDF1F5] bg-white p-4">
          <div className="flex items-center gap-2">
            <Link
              href={routes.public.quote}
              onClick={close}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#0033B8] px-5 text-[14.5px] font-bold text-white"
            >
              <span>Get a free quote</span>
              <LuArrowRight aria-hidden className="size-4" />
            </Link>
            <a
              href={telHref}
              aria-label="Call GoPlay Infra"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-[#DCE3EA] bg-white text-[#142438]"
            >
              <LuPhone aria-hidden className="size-4" />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-[#E8F5E3] text-[#1B9800]"
            >
              <FaWhatsapp aria-hidden className="size-5" />
            </a>
          </div>
          {officeHours ? (
            <p className="mt-2.5 text-center text-[12px] text-[#4A5B73]">
              {officeHours}
            </p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}

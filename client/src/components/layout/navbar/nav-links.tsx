"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { navLinks } from "@/content/navbar";
import { cn } from "@/lib/utils";

type NavLinksProps = {
  megaOpen: boolean;
  megaMenuId: string;
  megaButtonRef: React.RefObject<HTMLButtonElement | null>;
  onMegaClick: () => void;
  onMegaEnter: React.PointerEventHandler;
  onMegaLeave: React.PointerEventHandler;
  industriesOpen: boolean;
  industriesMenuId: string;
  hasIndustries: boolean;
  industriesButtonRef: React.RefObject<HTMLButtonElement | null>;
  onIndustriesToggle: () => void;
  onIndustriesEnter: React.PointerEventHandler;
  onIndustriesLeave: React.PointerEventHandler;
  projectsOpen: boolean;
  projectsMenuId: string;
  hasProjects: boolean;
  projectsButtonRef: React.RefObject<HTMLButtonElement | null>;
  onProjectsToggle: () => void;
  onProjectsEnter: React.PointerEventHandler;
  onProjectsLeave: React.PointerEventHandler;
};

function isActiveRoute(pathname: string, href: string, isMega?: boolean) {
  if (isMega) {
    return pathname.startsWith("/products") || pathname.startsWith("/services");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinksInner({
  megaOpen,
  megaMenuId,
  megaButtonRef,
  onMegaClick,
  onMegaEnter,
  onMegaLeave,
  industriesOpen,
  industriesMenuId,
  hasIndustries,
  industriesButtonRef,
  onIndustriesToggle,
  onIndustriesEnter,
  onIndustriesLeave,
  projectsOpen,
  projectsMenuId,
  hasProjects,
  projectsButtonRef,
  onProjectsToggle,
  onProjectsEnter,
  onProjectsLeave,
}: NavLinksProps) {
  const pathname = usePathname() || "/";

  const baseClass =
    "relative inline-flex h-[38px] items-center gap-1 rounded-[10px] px-2.5 text-[14px] font-medium whitespace-nowrap text-[#142438] transition-colors duration-150 hover:bg-[#F2F5F9] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0033B8] xl:px-3 xl:text-[15px]";

  return (
    <nav aria-label="Main" className="hidden items-center gap-[2px] lg:flex">
      {navLinks.map((item) => {
        const active = isActiveRoute(pathname, item.href, item.isMega);

        if (item.isMega) {
          return (
            <div
              key={item.id}
              onPointerEnter={onMegaEnter}
              onPointerLeave={onMegaLeave}
            >
              <button
                ref={megaButtonRef}
                type="button"
                aria-expanded={megaOpen}
                aria-controls={megaMenuId}
                onClick={onMegaClick}
                className={cn(
                  baseClass,
                  "cursor-pointer",
                  (active || megaOpen) && "font-semibold text-[#0033B8]",
                  megaOpen && "bg-[#F2F5F9]",
                )}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  data-open={megaOpen}
                  className="nav-caret ml-0.5"
                />
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-[4px] h-[2px] rounded-full bg-[#0033B8]"
                  />
                )}
              </button>
            </div>
          );
        }

        if (item.id === "projects" && hasProjects) {
          return (
            <div
              key={item.id}
              onPointerEnter={onProjectsEnter}
              onPointerLeave={onProjectsLeave}
              className={cn(
                "relative inline-flex h-[38px] items-center rounded-[10px] transition-colors duration-150 hover:bg-[#F2F5F9]",
                projectsOpen && "bg-[#F2F5F9]",
              )}
            >
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-full items-center pl-2.5 pr-1 text-[14px] font-medium whitespace-nowrap text-[#142438] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0033B8] focus-visible:rounded-l-[10px] xl:pl-3 xl:text-[15px]",
                  (active || projectsOpen) && "font-semibold text-[#0033B8]",
                )}
              >
                <span>{item.label}</span>
              </Link>
              <button
                ref={projectsButtonRef}
                type="button"
                aria-label="Open projects menu"
                aria-expanded={projectsOpen}
                aria-controls={projectsMenuId}
                onClick={onProjectsToggle}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" && !projectsOpen) {
                    e.preventDefault();
                    onProjectsToggle();
                  }
                }}
                className={cn(
                  "inline-flex h-full cursor-pointer items-center pl-0.5 pr-2 text-[#142438] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0033B8] focus-visible:rounded-r-[10px] xl:pr-2.5",
                  (active || projectsOpen) && "text-[#0033B8]",
                )}
              >
                <span
                  aria-hidden="true"
                  data-open={projectsOpen}
                  className="nav-caret"
                />
              </button>
              {active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 bottom-[4px] h-[2px] rounded-full bg-[#0033B8]"
                />
              )}
            </div>
          );
        }

        if (item.id === "industries" && hasIndustries) {
          return (
            <div
              key={item.id}
              onPointerEnter={onIndustriesEnter}
              onPointerLeave={onIndustriesLeave}
              className={cn(
                "relative inline-flex h-[38px] items-center rounded-[10px] transition-colors duration-150 hover:bg-[#F2F5F9]",
                industriesOpen && "bg-[#F2F5F9]",
              )}
            >
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-full items-center pl-2.5 pr-1 text-[14px] font-medium whitespace-nowrap text-[#142438] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0033B8] focus-visible:rounded-l-[10px] xl:pl-3 xl:text-[15px]",
                  (active || industriesOpen) && "font-semibold text-[#0033B8]",
                )}
              >
                <span>{item.label}</span>
              </Link>
              <button
                ref={industriesButtonRef}
                type="button"
                aria-label="Open industries menu"
                aria-expanded={industriesOpen}
                aria-controls={industriesMenuId}
                onClick={onIndustriesToggle}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" && !industriesOpen) {
                    e.preventDefault();
                    onIndustriesToggle();
                  }
                }}
                className={cn(
                  "inline-flex h-full cursor-pointer items-center pl-0.5 pr-2 text-[#142438] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#0033B8] focus-visible:rounded-r-[10px] xl:pr-2.5",
                  (active || industriesOpen) && "text-[#0033B8]",
                )}
              >
                <span
                  aria-hidden="true"
                  data-open={industriesOpen}
                  className="nav-caret"
                />
              </button>
              {active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 bottom-[4px] h-[2px] rounded-full bg-[#0033B8]"
                />
              )}
            </div>
          );
        }

        return (
          <Link
            key={item.id}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              baseClass,
              active && "font-semibold text-[#0033B8]",
            )}
          >
            <span>{item.label}</span>
            {item.isNew && (
              <span className="ml-1 inline-flex rounded-[6px] bg-[#FFCC0D] px-1.5 py-0.5 text-[10px] leading-none font-extrabold tracking-[0.04em] text-[#142438] uppercase">
                NEW
              </span>
            )}
            {active && (
              <span
                aria-hidden="true"
                className="absolute inset-x-3 bottom-[4px] h-[2px] rounded-full bg-[#0033B8]"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavLinks(props: NavLinksProps) {
  return (
    <Suspense
      fallback={
        <nav aria-label="Main" className="hidden items-center gap-[2px] lg:flex">
          {navLinks.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="relative inline-flex h-[38px] items-center gap-1 rounded-[10px] px-2.5 text-[14px] font-medium whitespace-nowrap text-[#142438] xl:px-3 xl:text-[15px]"
            >
              <span>{item.label}</span>
              {item.isNew && (
                <span className="ml-1 inline-flex rounded-[6px] bg-[#FFCC0D] px-1.5 py-0.5 text-[10px] leading-none font-extrabold tracking-[0.04em] text-[#142438] uppercase">
                  NEW
                </span>
              )}
            </Link>
          ))}
        </nav>
      }
    >
      <NavLinksInner {...props} />
    </Suspense>
  );
}

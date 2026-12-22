"use client";

import { Button } from "@goplay/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@goplay/ui/components/dropdown-menu";
import { Skeleton } from "@goplay/ui/components/skeleton";
import { cn } from "@goplay/ui/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import {
  Boxes,
  Building2,
  CornerDownRight,
  FileText,
  FolderKanban,
  HelpCircle,
  Images,
  Inbox,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Wrench,
  BadgeCheck,
  Handshake,
  Milestone,
  Package,
  Quote,
  Settings,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { LogoImage } from "@/components/site/logo";
import { adminApi } from "@/lib/admin/api";
import { useMe } from "@/lib/admin/hooks";

/** `permission`: hide the link from roles that can't open the page (the API checks anyway). */
type NavItem = { href: string; label: string; icon: LucideIcon; permission?: string };

const NAV: { heading?: string; items: NavItem[] }[] = [
  {
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
      { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, permission: "enquiries:read" },
    ],
  },
  {
    heading: "Catalogue",
    items: [
      { href: "/admin/categories", label: "Categories", icon: LayoutGrid },
      { href: "/admin/products", label: "Products", icon: Boxes },
      { href: "/admin/services", label: "Services", icon: Wrench },
    ],
  },
  {
    heading: "Work",
    items: [
      { href: "/admin/projects", label: "Projects", icon: FolderKanban },
      { href: "/admin/industries", label: "Industries", icon: Building2 },
    ],
  },
  {
    heading: "Site",
    items: [
      { href: "/admin/settings", label: "Settings", icon: Settings, permission: "site:write" },
      {
        href: "/admin/site/home-sports",
        label: "Home sports",
        icon: Trophy,
        permission: "site:write",
      },
      {
        href: "/admin/site/testimonials",
        label: "Testimonials",
        icon: Quote,
        permission: "site:write",
      },
      {
        href: "/admin/site/client-logos",
        label: "Client logos",
        icon: Handshake,
        permission: "site:write",
      },
      {
        href: "/admin/site/certifications",
        label: "Certifications",
        icon: BadgeCheck,
        permission: "site:write",
      },
      { href: "/admin/site/leaders", label: "Leadership", icon: Users, permission: "site:write" },
      {
        href: "/admin/site/milestones",
        label: "Milestones",
        icon: Milestone,
        permission: "site:write",
      },
      {
        href: "/admin/site/industry-packages",
        label: "Industry packages",
        icon: Package,
        permission: "site:write",
      },
    ],
  },
  {
    heading: "Content",
    items: [
      { href: "/admin/pages", label: "Pages", icon: FileText },
      { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
      { href: "/admin/redirects", label: "Redirects", icon: CornerDownRight },
    ],
  },
  { heading: "Files", items: [{ href: "/admin/media", label: "Media", icon: Images }] },
];

function allowed(permissions: readonly string[] | undefined, item: NavItem) {
  if (!item.permission) return true;
  return !!permissions && (permissions.includes("*") || permissions.includes(item.permission));
}

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: me, isLoading } = useMe();
  const nav = NAV.map((section) => ({
    ...section,
    items: section.items.filter((item) => allowed(me?.permissions, item)),
  })).filter((section) => section.items.length > 0);

  async function logout() {
    await adminApi.POST("/api/auth/logout");
    queryClient.clear();
    router.replace("/admin/login");
  }

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="hidden w-60 shrink-0 border-r bg-background md:flex md:flex-col">
        <Link href="/admin" aria-label="Admin home" className="flex items-end gap-2 px-5 py-5">
          <LogoImage width={120} />
          <span className="pb-1 text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            Admin
          </span>
        </Link>
        <nav aria-label="Admin" className="flex-1 space-y-5 px-3 pb-6">
          {nav.map((section, i) => (
            <div key={section.heading ?? i}>
              {section.heading ? (
                <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  {section.heading}
                </p>
              ) : null}
              <ul className="space-y-0.5">
                {section.items.map(({ href, label, icon: Icon }) => {
                  const active = isActive(pathname, href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm",
                          active
                            ? "bg-accent font-medium text-accent-foreground"
                            : "hover:bg-muted",
                        )}
                      >
                        <Icon className="size-4" aria-hidden /> {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b bg-background px-4 md:px-8">
          <nav aria-label="Admin sections" className="flex gap-3 overflow-x-auto text-sm md:hidden">
            {nav
              .flatMap((s) => s.items)
              .map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={isActive(pathname, href) ? "font-medium text-primary" : ""}
                >
                  {label}
                </Link>
              ))}
          </nav>
          <div className="ml-auto">
            {isLoading || !me ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    {me.name}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>
                    {me.email}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {me.role.name}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => void logout()}>
                    <LogOut /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </header>
        <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex gap-2">{actions}</div> : null}
    </div>
  );
}

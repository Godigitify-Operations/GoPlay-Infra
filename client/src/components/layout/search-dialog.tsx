"use client";

import { useRouter } from "next/navigation";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Menu } from "@/lib/api/public";
import { NAV } from "@/lib/site";

/** Search over product categories, services and the main pages. */
export default function SearchDialog({
  menu,
  open,
  onOpenChange,
}: {
  menu: Menu | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const sections = [
    {
      heading: "Products",
      base: "/products/",
      items: menu?.product_groups.flatMap((g) => g.items) ?? [],
    },
    {
      heading: "Services",
      base: "/services/",
      items: menu?.service_groups.flatMap((g) => g.items) ?? [],
    },
  ];
  const go = (href: string) => {
    onOpenChange(false);
    router.push(href);
  };
  const item = "min-h-11 cursor-pointer rounded-lg px-3 text-base sm:min-h-10 sm:text-[15px]";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-3 translate-y-0 gap-0 overflow-hidden rounded-2xl p-0 sm:top-[12vh] sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription className="sr-only">
          Find a product category, service or page
        </DialogDescription>
        <Command className="[&_[data-slot=command-input-wrapper]]:h-14 [&_[data-slot=command-input-wrapper]]:px-4">
          {/* 16px text: smaller makes iPhones zoom in. */}
          <CommandInput placeholder="Search products and services" className="text-base" />
          <CommandList className="max-h-[min(26rem,60dvh)] p-2">
            <CommandEmpty>Nothing found. Try a sport, for example cricket.</CommandEmpty>
            {sections.map((s) => (
              <CommandGroup key={s.heading} heading={s.heading}>
                {s.items.map((i) => (
                  <CommandItem
                    key={i.slug}
                    value={`${s.heading} ${i.name}`}
                    onSelect={() => go(s.base + i.slug)}
                    className={item}
                  >
                    {i.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
            <CommandGroup heading="Pages">
              {NAV.map((n) => (
                <CommandItem
                  key={n.href}
                  value={`Page ${n.label}`}
                  onSelect={() => go(n.href)}
                  className={item}
                >
                  {n.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

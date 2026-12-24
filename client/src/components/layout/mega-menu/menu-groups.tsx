import Link from "next/link";
import { LuChevronRight } from "react-icons/lu";

import { cn } from "@/lib/utils";

import type { MenuGroup, MenuLink } from "./types";

const dotColors = [
  "bg-[#10B981]",
  "bg-[#3B82F6]",
  "bg-[#EF4444]",
  "bg-[#F59E0B]",
  "bg-[#4F46E5]",
];

type MenuGroupsProps = {
  groups: MenuGroup[];
  allLabel: string;
  allHref: string;
  onHoverLink?: (link: MenuLink | null) => void;
};

export function MenuGroups({
  groups,
  allLabel,
  allHref,
  onHoverLink,
}: MenuGroupsProps) {
  return (
    <div
      className="flex min-w-0 flex-1 flex-col"
      onMouseLeave={() => onHoverLink?.(null)}
    >
      <div className="flex flex-col gap-5">
        {groups.map((group, index) => (
          <div key={group.name} className="flex flex-col gap-2">
            <h3 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.08em] text-[#64748B] uppercase">
              <span
                aria-hidden
                className={cn(
                  "size-1.5 rounded-full",
                  dotColors[index % dotColors.length],
                )}
              />
              {group.name}
            </h3>
            <ul className="grid grid-cols-3 gap-x-6 gap-y-0.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onMouseEnter={() => onHoverLink?.(link)}
                    onFocus={() => onHoverLink?.(link)}
                    className="group/item flex items-center justify-between py-1.5 text-[14px] font-normal text-[#1E293B] transition-colors hover:text-[#0B0F19]"
                  >
                    <span className="truncate">{link.label}</span>
                    <LuChevronRight
                      aria-hidden
                      className="size-3.5 shrink-0 stroke-[1.6] text-[#CBD5E1] transition-all group-hover/item:translate-x-0.5 group-hover/item:text-[#64748B]"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-auto border-t border-[#E5E7EB] pt-4">
        <Link
          href={allHref}
          className="group/all inline-flex items-center gap-2 text-[14px] font-semibold text-[#1E3A8A] transition-colors hover:text-[#0B0F19]"
        >
          <span>{allLabel}</span>
          <span
            aria-hidden
            className="inline-block transition-transform group-hover/all:translate-x-0.5"
          >
            &rarr;
          </span>
        </Link>
      </div>
    </div>
  );
}

import { LuCreditCard, LuFileText, LuRotateCcw, LuTruck } from "react-icons/lu";

import type { ShopTrustItem } from "../../types";
import { DevTodoChip } from "./dev-todo-chip";

const ICONS = {
  cod: LuCreditCard,
  gst: LuFileText,
  delivery: LuTruck,
  returns: LuRotateCcw,
} as const;

type DeliveryReturnsProps = {
  items: readonly ShopTrustItem[];
};

export function DeliveryReturns({ items }: DeliveryReturnsProps) {
  return (
    <section
      aria-label="Shop assurances"
      className="mx-auto max-w-[1440px] px-3 sm:px-4 lg:px-14"
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-[#E6ECF2] overflow-hidden rounded-[18px] border border-[#E6ECF2] bg-[#F5F7FA] lg:grid-cols-4 lg:divide-y-0">
        {items.map((item) => {
          const Icon = ICONS[item.id];
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3.5 sm:px-5 sm:py-4"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-white text-[#0033B8] shadow-[0_4px_12px_-6px_rgba(20,36,56,0.18)]"
              >
                <Icon className="size-[18px]" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] leading-snug font-bold text-[#142438] sm:text-[13.5px]">
                  {item.title}
                  {item.todoLabel && <DevTodoChip label={item.todoLabel} />}
                </p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-[#4A5B73] sm:text-[12px]">
                  {item.line}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  LuChevronRight,
  LuMapPin,
  LuPhoneCall,
  LuShoppingBag,
  LuUser,
} from "react-icons/lu";

import { routes } from "@/config/routes";
import { DevSampleText } from "@/components/shared/dev-sample-text";
import { addGuestCartEntry } from "@/lib/guest-cart";
import type { ShopProduct } from "@/lib/shop-types";
import { formatInr } from "@/lib/shop-storage";

import {
  cancelAccountOrder,
  getInitials,
  logoutAccountSession,
  useAccountOrders,
  useAccountProfile,
  type AccountOrderRecord,
} from "../account-store";
import { CancelOrderDialog } from "./cancel-order-dialog";
import { OrderCard } from "./order-card";

const TILES = [
  {
    href: routes.public.accountOrders,
    title: "My orders",
    line: "Track, cancel, return, invoices",
    Icon: LuShoppingBag,
  },
  {
    href: routes.public.addresses,
    title: "Addresses",
    line: "School, office and home",
    Icon: LuMapPin,
  },
  {
    href: routes.public.profile,
    title: "Profile and security",
    line: "Name, email, mobile, password",
    Icon: LuUser,
  },
  {
    href: routes.public.contact,
    title: "Help and support",
    line: "WhatsApp, returns, FAQs",
    Icon: LuPhoneCall,
  },
] as const;

type AccountHomeViewProps = {
  buyAgainProducts: readonly ShopProduct[];
};

export function AccountHomeView({ buyAgainProducts }: AccountHomeViewProps) {
  const router = useRouter();
  const profile = useAccountProfile();
  const orders = useAccountOrders();

  const [cancelTarget, setCancelTarget] = useState<AccountOrderRecord | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  const firstName = profile.fullName.trim().split(/\s+/)[0] || "there";
  const initials = getInitials(profile.fullName);

  const newestOpen = orders.find(
    (o) =>
      o.lifecycle === "paid" ||
      o.lifecycle === "cod" ||
      o.lifecycle === "packed" ||
      o.lifecycle === "shipped",
  );

  function showNotice(msg: string) {
    setNotice(msg);
    window.setTimeout(() => setNotice((curr) => (curr === msg ? null : curr)), 3200);
  }

  function handleAddBuyAgain(product: ShopProduct) {
    const defaultSize = product.variants?.find((v) => v.stock > 0)?.size;
    const res = addGuestCartEntry(product, { size: defaultSize });
    if (res.ok) showNotice(`Added ${product.name} to cart.`);
    else showNotice(res.message);
  }

  function handleLogout() {
    logoutAccountSession();
    router.push(routes.home);
  }

  return (
    <div className="flex flex-col gap-7">
      {/* Desktop Heading */}
      <div className="hidden lg:block">
        <h1 className="text-[34px] leading-tight font-extrabold tracking-[-0.03em] text-goplay-ink">
          Hello, {firstName}
        </h1>
        <p className="mt-1 text-[15px] text-[#4A5B73]">
          Everything about your orders and account, in one place.
        </p>
      </div>

      {/* Mobile Header + Dark Greeting Card + Grouped List */}
      <div className="flex flex-col gap-4 lg:hidden">
        <h1 className="text-[28px] leading-none font-extrabold tracking-[-0.03em] text-goplay-ink">
          My account
        </h1>

        <div className="flex items-center gap-3.5 rounded-[20px] bg-goplay-ink p-4 text-white">
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-goplay-yellow text-[15px] font-extrabold text-goplay-ink"
          >
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[17px] font-extrabold">
              Hello, {firstName}
            </p>
            <p className="truncate text-[13px] text-white/75">
              {profile.email}
            </p>
          </div>
        </div>

        <ul className="divide-y divide-[#EDF1F5] overflow-hidden rounded-[20px] border border-[#E6ECF2] bg-white">
          {TILES.map(({ href, title, line, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-[#F8FAFC]"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#EEF4FF] text-goplay-blue">
                  <Icon aria-hidden className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-extrabold text-goplay-ink">
                    {title}
                  </p>
                  <p className="truncate text-[12.5px] text-[#64748B]">{line}</p>
                </div>
                <LuChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-[#94A3B8]"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Desktop 4 Tiles */}
      <div className="hidden grid-cols-2 gap-3.5 lg:grid xl:grid-cols-4">
        {TILES.map(({ href, title, line, Icon }, idx) => (
          <Link
            key={href}
            href={href}
            style={{ animationDelay: `${idx * 60}ms` }}
            className="acc-rise group flex items-start gap-3.5 rounded-[18px] border border-[#E6ECF2] bg-white p-4 transition-all duration-200 hover:-translate-y-[2px] hover:border-goplay-blue/40 hover:shadow-[0_12px_28px_-18px_rgba(20,36,56,0.25)]"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[#EEF4FF] text-goplay-blue">
              <Icon aria-hidden className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[14.5px] font-extrabold text-goplay-ink group-hover:text-goplay-blue">
                {title}
              </p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-[#64748B]">
                {line}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {notice && (
        <p
          role="status"
          className="rounded-[12px] bg-[#EEF9EB] px-4 py-2.5 text-[13px] font-bold text-[#146E00]"
        >
          {notice}
        </p>
      )}

      {/* In progress newest open order */}
      {newestOpen && (
        <section aria-labelledby="acc-in-progress-heading" className="acc-rise">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2
              id="acc-in-progress-heading"
              className="text-[12px] font-extrabold tracking-[0.14em] text-[#64748B] uppercase lg:text-[20px] lg:tracking-[-0.02em] lg:text-goplay-ink lg:normal-case"
            >
              In progress
            </h2>
            <Link
              href={routes.public.accountOrders}
              className="inline-flex items-center gap-0.5 text-[13px] font-bold text-goplay-blue hover:underline"
            >
              <span>All orders</span>
              <LuChevronRight aria-hidden className="size-4" />
            </Link>
          </div>
          <OrderCard
            order={newestOpen}
            onCancel={(o) => setCancelTarget(o)}
            onInvoiceNotice={() =>
              showNotice("Invoice becomes available once packed.")
            }
          />
        </section>
      )}

      {/* Buy again */}
      {buyAgainProducts.length > 0 && (
        <section aria-labelledby="acc-buy-again-heading" className="acc-rise">
          <h2
            id="acc-buy-again-heading"
            className="mb-3 text-[20px] font-extrabold tracking-[-0.02em] text-goplay-ink"
          >
            Buy again
          </h2>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {buyAgainProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-3 rounded-[18px] border border-[#E6ECF2] bg-white p-3.5 transition-transform duration-200 hover:-translate-y-[2px]"
              >
                <Link
                  href={routes.public.shopItem(product.category, product.slug)}
                  style={{ backgroundColor: product.tint }}
                  className="relative size-[56px] shrink-0 overflow-hidden rounded-[12px]"
                >
                  <Image
                    src={product.images[0] || "/images/photos/trophy-cup.webp"}
                    alt={product.name}
                    fill
                    sizes="56px"
                    className="object-contain p-1.5"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={routes.public.shopItem(product.category, product.slug)}
                    className="block truncate text-[13.5px] font-extrabold text-goplay-ink hover:text-goplay-blue"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-0.5 text-[12px] text-[#64748B] tabular-nums">
                    {formatInr(product.price)}
                    {product.isSamplePrice && (
                      <DevSampleText> · sample</DevSampleText>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddBuyAgain(product)}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#DCE3EA] bg-white px-4 text-[12.5px] font-bold text-goplay-ink transition-colors hover:border-goplay-ink hover:bg-goplay-ink hover:text-white"
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mobile full-width Log out button */}
      <button
        type="button"
        onClick={handleLogout}
        className="mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-[14px] border border-[#E6ECF2] bg-white text-[14.5px] font-extrabold text-goplay-red hover:bg-[#FDECEC] lg:hidden"
      >
        Log out
      </button>

      <CancelOrderDialog
        open={Boolean(cancelTarget)}
        orderId={cancelTarget?.id ?? ""}
        hasPersonalised={Boolean(
          cancelTarget?.items.some(
            (i) => i.personalisationRows?.length || i.engravingText,
          ),
        )}
        paymentMethodLabel={cancelTarget?.paymentSubMethod ?? "payment method"}
        onClose={() => setCancelTarget(null)}
        onConfirm={(reason) => {
          if (!cancelTarget) return;
          cancelAccountOrder(cancelTarget.id, reason);
          showNotice(`Order ${cancelTarget.id} cancelled.`);
          setCancelTarget(null);
        }}
      />
    </div>
  );
}

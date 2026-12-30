import type { Metadata } from "next";

import { AccountHomeView } from "@/features/account/components/account-home-view";
import { getShopCategoryPageData } from "@/features/shop/queries";

export const metadata: Metadata = {
  title: "My account — GoPlay Shop",
  description:
    "Track orders, manage delivery addresses, and update your GoPlay Shop profile and security settings.",
};

export default async function AccountPage() {
  const data = await getShopCategoryPageData("all");
  const products = data?.products ?? [];
  const slugs = [
    "sports-day-medal",
    "student-desk-and-bench",
    "dry-fit-team-jersey",
  ];
  const buyAgainProducts = slugs
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return <AccountHomeView buyAgainProducts={buyAgainProducts} />;
}

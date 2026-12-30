import type { Metadata } from "next";

import { OrdersListView } from "@/features/account/components/orders-list-view";
import { getShopCategoryPageData } from "@/features/shop/queries";

export const metadata: Metadata = {
  title: "My orders — GoPlay Shop",
  description: "View, filter, search, and track your GoPlay Shop orders.",
};

export default async function AccountOrdersPage() {
  const data = await getShopCategoryPageData("all");
  return <OrdersListView catalogueProducts={data?.products ?? []} />;
}

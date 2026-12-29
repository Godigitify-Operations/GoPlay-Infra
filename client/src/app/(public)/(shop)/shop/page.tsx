import type { Metadata } from "next";

import { BulkOrders } from "@/features/shop/components/catalogue/bulk-orders";
import { CategoryCards } from "@/features/shop/components/catalogue/category-cards";
import { DeliveryReturns } from "@/features/shop/components/catalogue/delivery-returns";
import { PopularItems } from "@/features/shop/components/catalogue/popular-items";
import { RecentlyViewed } from "@/features/shop/components/catalogue/recently-viewed";
import { ShopBanner } from "@/features/shop/components/catalogue/shop-banner";
import { ShopCategoryBlocks } from "@/features/shop/components/catalogue/shop-category-blocks";
import { ShopPersonalise } from "@/features/shop/components/catalogue/shop-personalise";
import { ShopReveal } from "@/features/shop/components/catalogue/shop-reveal";
import { ShopUseTiles } from "@/features/shop/components/catalogue/shop-use-tiles";
import { getShopHomeData } from "@/features/shop/queries";

export const metadata: Metadata = {
  title: "Shop — Team T-shirts, Trophies & School Furniture",
  description:
    "Order team jerseys, T-shirts, engraved trophies, medals and school furniture from GoPlay Infra. Ready-to-ship items and bulk quotes for schools and academies.",
};

export default async function ShopPage() {
  const { slides, trustItems, typeArches, useTiles, products } =
    await getShopHomeData();

  return (
    <div className="flex flex-col gap-8 bg-white pb-14 sm:gap-14 sm:pb-20">
      <ShopBanner slides={slides} />

      <ShopReveal>
        <DeliveryReturns items={trustItems} />
      </ShopReveal>

      <ShopReveal>
        <CategoryCards items={typeArches} />
      </ShopReveal>

      <ShopReveal>
        <PopularItems products={products} />
      </ShopReveal>

      <ShopReveal>
        <ShopUseTiles items={useTiles} />
      </ShopReveal>

      <ShopReveal>
        <ShopPersonalise products={products} />
      </ShopReveal>

      <ShopReveal>
        <ShopCategoryBlocks products={products} />
      </ShopReveal>

      <ShopReveal>
        <BulkOrders />
      </ShopReveal>

      <RecentlyViewed />
    </div>
  );
}

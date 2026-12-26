import type { ProductBuy, ProductItemEntry, ProductSetting, Place } from "@/content/products";

export type ProductFilterState = {
  places: Place[];
  setting: "all" | "outdoor" | "indoor";
  buy: "any" | "online" | "quote";
};

export const DEFAULT_PRODUCT_FILTER: ProductFilterState = {
  places: [],
  setting: "all",
  buy: "any",
};

const VALID_PLACES: readonly Place[] = [
  "school",
  "club",
  "society",
  "home",
  "public",
];

export function hasActiveFilters(filter: ProductFilterState): boolean {
  return (
    filter.places.length > 0 ||
    filter.setting !== "all" ||
    filter.buy !== "any"
  );
}

export function matchesProductFilter(
  product: Pick<ProductItemEntry, "places" | "setting" | "buy">,
  filter: ProductFilterState,
): boolean {
  if (filter.places.length > 0) {
    const placeMatch = filter.places.some((p) => product.places.includes(p));
    if (!placeMatch) return false;
  }

  if (filter.setting === "outdoor") {
    if (product.setting !== "outdoor" && product.setting !== "both") {
      return false;
    }
  } else if (filter.setting === "indoor") {
    if (product.setting !== "indoor" && product.setting !== "both") {
      return false;
    }
  }

  if (filter.buy === "online") {
    if (product.buy !== "online" && product.buy !== "both") {
      return false;
    }
  } else if (filter.buy === "quote") {
    if (product.buy !== "quote" && product.buy !== "both") {
      return false;
    }
  }

  return true;
}

export function parseFilterParams(params: URLSearchParams): ProductFilterState {
  const rawPlace = params.get("place") ?? "";
  const places = rawPlace
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s): s is Place => (VALID_PLACES as readonly string[]).includes(s));

  const rawSetting = params.get("setting");
  const setting: ProductFilterState["setting"] =
    rawSetting === "outdoor" || rawSetting === "indoor" ? rawSetting : "all";

  const rawBuy = params.get("buy");
  const buy: ProductFilterState["buy"] =
    rawBuy === "online" || rawBuy === "quote" ? rawBuy : "any";

  return { places, setting, buy };
}

export function serializeFilterParams(filter: ProductFilterState): string {
  const sp = new URLSearchParams();
  if (filter.places.length > 0) {
    sp.set("place", filter.places.join(","));
  }
  if (filter.setting !== "all") {
    sp.set("setting", filter.setting);
  }
  if (filter.buy !== "any") {
    sp.set("buy", filter.buy);
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export type SettingBadgeInfo = {
  icon: "sun" | "home";
  label: string;
};

export function getSettingLabel(setting: ProductSetting): SettingBadgeInfo {
  if (setting === "indoor") return { icon: "home", label: "Indoor" };
  if (setting === "both") return { icon: "sun", label: "Indoor & outdoor" };
  return { icon: "sun", label: "Outdoor" };
}

export function canBuyOnline(buy: ProductBuy): boolean {
  return buy === "online" || buy === "both";
}

export const CART_KEY = "gp-guest-cart";
export const CART_EVENT = "gp:cart-updated";
export const RECENT_KEY = "gp-recent-products";
export const RECENT_EVENT = "gp:recent-products-updated";
export const GUEST_COOKIE = "guest_id";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Format integer paise as INR rupees (e.g. 54900 -> "₹549"). */
export function formatInr(paise: number): string {
  return inrFormatter.format(Math.round(paise / 100));
}

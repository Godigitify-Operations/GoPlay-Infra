export type PublicCouponRule = {
  code: string;
  rule: string;
  percentOff: number;
  minTotalPaise: number;
};

/** Single source of truth for sample coupons until the admin coupons API is wired. */
export const SAMPLE_PUBLIC_COUPONS: readonly PublicCouponRule[] = [
  {
    code: "TEAM10",
    rule: "Sample coupon: 10% off orders above ₹1,000.",
    percentOff: 10,
    minTotalPaise: 100000,
  },
];

export function evaluateCouponRule(
  code: string | null,
  subtotalPaise: number,
  coupons: readonly PublicCouponRule[] = SAMPLE_PUBLIC_COUPONS,
): { code: string; amount: number } | null {
  if (!code) return null;
  const normalized = code.trim().toUpperCase();
  const match = coupons.find((c) => c.code === normalized);
  if (!match || subtotalPaise < match.minTotalPaise) return null;
  return {
    code: match.code,
    amount: Math.round((subtotalPaise * match.percentOff) / 100),
  };
}

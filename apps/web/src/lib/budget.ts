/** Quote form budget ranges (OQ-005). Keep in step with BUDGET_LABELS in apps/api/app/schemas/public.py. */
// TODO(client): confirm the ranges.
export const BUDGET_OPTIONS = [
  { value: "below-5-lakh", label: "Below ₹5 lakh" },
  { value: "5-15-lakh", label: "₹5 to 15 lakh" },
  { value: "15-50-lakh", label: "₹15 to 50 lakh" },
  { value: "above-50-lakh", label: "Above ₹50 lakh" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export type BudgetValue = (typeof BUDGET_OPTIONS)[number]["value"];

export function budgetLabel(value: string | null | undefined): string | null {
  return BUDGET_OPTIONS.find((o) => o.value === value)?.label ?? null;
}
